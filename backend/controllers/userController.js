import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";
import crypto from "crypto";
import mongoose from "mongoose";
import userModel from "../models/userModel.js";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";
import slotModel from "../models/slotModel.js";
import { v2 as cloudinary } from 'cloudinary'
import stripe from "stripe";
import razorpay from 'razorpay';
import { isValidCoordinates, isAddressInsideProviderRadius } from "../utils/geo.js";
import { calculateAppointmentPrice } from "../utils/appointmentPricing.js";
import { statusFromLegacyFlags, canTransitionAppointment } from "../utils/appointmentLifecycle.js";
import { doAppointmentRangesOverlap } from "../utils/appointmentScheduling.js";
import { createNotification } from "../utils/notifications.js";

// Gateway Initialize
const stripeInstance = process.env.STRIPE_SECRET_KEY
    ? new stripe(process.env.STRIPE_SECRET_KEY)
    : null;

const razorpayInstance = (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)
    ? new razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
    : null;

const paymentBreakdown = (amount) => {
    const total = Number(amount)
    const platformCommission = Number((total * 0.2).toFixed(2))
    return {
        platformCommission,
        physiotherapistEarnings: Number((total - platformCommission).toFixed(2))
    }
}

const markAppointmentPaid = async (appointmentId, userId) => {
    const appointment = await appointmentModel.findOne({ _id: appointmentId, userId })
    if (!appointment || appointment.docData?.isDemo) return false
    await appointmentModel.findByIdAndUpdate(appointmentId, {
        payment: true,
        ...paymentBreakdown(appointment.amount)
    })
    return true
}

// API to register user
const registerUser = async (req, res) => {

    try {
        const { name, email, password, phone, district, taluka } = req.body;

        // checking for all data to register user
        if (!name || !email || !password) {
            return res.json({ success: false, message: 'Missing Details' })
        }

        // validating email format
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" })
        }

        // validating strong password
        if (password.length < 8) {
            return res.json({ success: false, message: "Please enter a strong password" })
        }

        if (phone && !validator.isMobilePhone(String(phone).trim(), 'en-IN')) {
            return res.json({ success: false, message: 'Please enter a valid phone number' })
        }
        const normalizedEmail = String(email).trim().toLowerCase()
        const normalizedPhone = phone ? String(phone).trim() : null
        const existingUser = await userModel.findOne({
            $or: [
                { email: normalizedEmail },
                ...(normalizedPhone ? [{ phone: normalizedPhone }] : [])
            ]
        })
        if (existingUser) {
            return res.status(409).json({ success: false, message: 'An account with this email or phone number already exists.' })
        }

        // hashing user password
        const salt = await bcrypt.genSalt(10); // the more no. round the more time it will take
        const hashedPassword = await bcrypt.hash(password, salt)

        const userData = {
            name,
            email: normalizedEmail,
            password: hashedPassword,
            ...(normalizedPhone ? { phone: normalizedPhone } : {}),
            ...(district ? { district } : {}),
            ...(taluka ? { taluka } : {}),
        }

        const newUser = new userModel(userData)
        const user = await newUser.save()
        const token = jwt.sign({ id: user._id, role: 'patient' }, process.env.JWT_SECRET, { expiresIn: '1h' })

        res.json({ success: true, token })

    } catch (error) {
        console.log(error)
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode ? error.message : 'Unable to submit the appointment request.'
        })
    }
}

// API to login user
const loginUser = async (req, res) => {

    try {
        const { email, password } = req.body;
        const user = await userModel.findOne({ email })

        if (!user) {
            return res.json({ success: false, message: "User does not exist" })
        }
        if (user.deactivated) {
            return res.status(403).json({ success: false, message: 'This account is deactivated.' })
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (isMatch) {
            const token = jwt.sign({ id: user._id, role: 'patient' }, process.env.JWT_SECRET, { expiresIn: '1h' })
            res.json({ success: true, token })
        }
        else {
            res.json({ success: false, message: "Invalid credentials" })
        }
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to get user profile data
const getProfile = async (req, res) => {

    try {
        const { userId } = req.body
        const userData = await userModel.findById(userId).select('-password')

        res.json({ success: true, userData })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to update user profile
const updateProfile = async (req, res) => {

    try {

        const { userId, name, phone, address, dob, gender, district, taluka, village, language, notificationsEnabled } = req.body
        const imageFile = req.file

        if (!name || !phone || !dob || !gender) {
            return res.json({ success: false, message: "Data Missing" })
        }

        await userModel.findByIdAndUpdate(userId, { name, phone, address: JSON.parse(address), dob, gender, district, taluka, village, language, notificationsEnabled })

        if (imageFile) {

            // upload image to cloudinary
            const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: "image" })
            const imageURL = imageUpload.secure_url

            await userModel.findByIdAndUpdate(userId, { image: imageURL })
        }

        res.json({ success: true, message: 'Profile Updated' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to book appointment 
const bookAppointment = async (req, res) => {

    try {

        const {
            userId,
            docId,
            slotDate,
            slotTime,
            consultationType = 'in-clinic',
            isUrgent = false,
            patientAddress = null,
            familyMember = null,
            healthConcern = '',
            landmark = '',
            visitInstructions = '',
            treatmentType = '',
            treatmentDurationMinutes = 30,
            travelCharge = 0,
            additionalCharges = 0
        } = req.body
        const parsedSlotDate = typeof slotDate === 'string' ? new Date(`${slotDate}T00:00:00.000Z`) : null
        const dateMatches = parsedSlotDate && !Number.isNaN(parsedSlotDate.getTime()) &&
            parsedSlotDate.toISOString().slice(0, 10) === slotDate
        const timeMatches = typeof slotTime === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(slotTime)
        if (typeof docId !== 'string' || !/^[a-f\d]{24}$/i.test(docId) || !dateMatches || !timeMatches || !['in-clinic', 'video', 'home-visit', 'same-day'].includes(consultationType)) {
            return res.status(400).json({ success: false, message: 'Select a valid physiotherapist, date, time, and consultation type.' })
        }
        const appointmentStart = new Date(`${slotDate}T${slotTime}:00`)
        if (Number.isNaN(appointmentStart.getTime()) || appointmentStart.getTime() <= Date.now()) {
            return res.status(400).json({ success: false, message: 'Appointment date and time must be in the future.' })
        }

        const [docData, userData] = await Promise.all([
            doctorModel.findOne({
                _id: docId,
                $or: [
                    { verificationStatus: 'verified', isVerified: true },
                    { verificationStatus: 'Approved', isVerified: true }
                ],
                active: { $ne: false },
                isDemo: { $ne: true }
            }).select('-password -email -clinicLicenseNumber -rejectionReason -reviews -location'),
            userModel.findById(userId).select('-password'),
        ])
        if (!docData) return res.status(404).json({ success: false, message: 'Verified physiotherapist not found.' })
        if (!userData) return res.status(401).json({ success: false, message: 'Patient account not found. Please sign in again.' })
        if (!docData.available) return res.status(409).json({ success: false, message: 'Physiotherapist is not currently available.' })

        const consultationModes = docData.consultationModes || []
        const serviceAvailable = consultationType === 'home-visit'
            ? docData.homeVisitAvailable === true
            : consultationType === 'same-day'
                ? docData.sameDayAvailable === true
                : consultationModes.includes(consultationType)
        if (!serviceAvailable) {
            return res.status(400).json({ success: false, message: 'This consultation type is not available.' })
        }
        if (consultationType === 'home-visit' && (!patientAddress?.line1?.trim() || !patientAddress?.taluka?.trim() || !patientAddress?.village?.trim())) {
            return res.status(400).json({ success: false, message: 'Patient address is required for a home visit.' })
        }
        if (consultationType === 'home-visit') {
            if (!isValidCoordinates(patientAddress?.latitude, patientAddress?.longitude)) {
                return res.status(400).json({ success: false, message: 'Patient latitude and longitude are required for a home visit.' })
            }
            if (!isValidCoordinates(docData.latitude, docData.longitude)) {
                return res.status(400).json({ success: false, message: 'Physiotherapist location is not configured for home visits.' })
            }
            const providerRadiusMeters = Number(docData.serviceRadius || 15) * 1000
            if (!isAddressInsideProviderRadius(
                patientAddress.latitude,
                patientAddress.longitude,
                docData.latitude,
                docData.longitude,
                providerRadiusMeters
            )) {
                return res.status(400).json({ success: false, message: 'The patient address is outside this physiotherapist service area.' })
            }
        }
        if (isUrgent && (consultationType !== 'same-day' || !docData.sameDayAvailable)) {
            return res.status(400).json({ success: false, message: 'Same-day appointments are not available with this provider.' })
        }

        const slotConsultationType = consultationType === 'video'
            ? 'video'
            : consultationType === 'same-day'
                ? 'same-day'
                : 'in-clinic'
        if (!Number.isInteger(Number(treatmentDurationMinutes)) || Number(treatmentDurationMinutes) < 15) {
            return res.status(400).json({ success: false, message: 'Treatment duration must be at least 15 minutes.' })
        }

        let price
        try {
            price = calculateAppointmentPrice({
                consultationFee: docData.fees,
                homeVisitFee: consultationType === 'home-visit' ? docData.homeVisitFee : 0,
                travelCharge,
                additionalCharges,
                consultationType
            })
        } catch (error) {
            return res.status(400).json({ success: false, message: error.message })
        }

        const session = await mongoose.startSession()
        let newAppointment
        try {
            await session.withTransaction(async () => {
                const bookedSlot = await slotModel.findOneAndUpdate(
                    { docId, date: slotDate, time: slotTime, consultationType: slotConsultationType, isBooked: false },
                    { $set: { isBooked: true, bookedBy: userId, updatedAt: Date.now() } },
                    { new: true, session }
                )
                if (!bookedSlot) {
                    const conflict = new Error('That appointment slot is no longer available. Please choose another time.')
                    conflict.statusCode = 409
                    throw conflict
                }

                const doctorSnapshot = docData.toObject()
                delete doctorSnapshot.slots_booked
                const [year, month, day] = slotDate.split('-').map(Number)
                const legacySlotDate = `${day}_${month}_${year}`
                const existingAppointments = await appointmentModel.find(
                    { docId, slotDate: legacySlotDate, cancelled: false },
                    null,
                    { session }
                )
                const overlapping = existingAppointments.some((appointment) =>
                    doAppointmentRangesOverlap(
                        slotTime,
                        Number(treatmentDurationMinutes),
                        appointment.slotTime,
                        Number(appointment.treatmentDurationMinutes || 30)
                    )
                )
                if (overlapping) {
                    const conflict = new Error('That appointment overlaps an existing booking. Please choose another time.')
                    conflict.statusCode = 409
                    throw conflict
                }
                const appointmentData = {
                    userId,
                    docId,
                    slotId: String(bookedSlot._id),
                    userData,
                    docData: doctorSnapshot,
                    amount: price.totalAmount,
                    consultationCharges: price.consultationCharges,
                    travelCharges: price.travelCharges,
                    additionalCharges: price.additionalCharges,
                    totalAmount: price.totalAmount,
                    slotTime,
                    slotDate: legacySlotDate,
                    consultationType,
                    isUrgent: consultationType === 'same-day' && isUrgent === true,
                    patientAddress: consultationType === 'home-visit' ? patientAddress : null,
                    homeVisitFee: consultationType === 'home-visit' ? (docData.homeVisitFee || 0) : 0,
                    familyMember: familyMember && typeof familyMember === 'object' ? familyMember : null,
                    healthConcern: String(healthConcern || '').trim().slice(0, 1000),
                    landmark: String(landmark || '').trim().slice(0, 300),
                    visitInstructions: String(visitInstructions || '').trim().slice(0, 1000),
                    treatmentType: String(treatmentType || '').trim().slice(0, 200),
                    treatmentDurationMinutes: Number(treatmentDurationMinutes),
                    status: 'Requested',
                    statusHistory: [{
                        status: 'Requested',
                        changedByRole: 'patient',
                        changedById: String(userId),
                        reason: 'Appointment booking requested',
                        changedAt: new Date()
                    }],
                    date: Date.now()
                }

                newAppointment = await appointmentModel.create([appointmentData], { session }).then((appointments) => appointments[0])
            })
            await createNotification({
                recipientRole: 'patient',
                recipientId: String(userId),
                type: 'appointment-requested',
                title: 'Appointment requested',
                message: 'Your physiotherapy appointment request was submitted.',
                dedupeKey: `appointment-requested:${newAppointment._id}`
            })
            await createNotification({
                recipientRole: 'doctor',
                recipientId: String(docId),
                type: 'appointment-requested',
                title: 'New appointment request',
                message: 'A patient has requested an appointment.',
                dedupeKey: `doctor-appointment-requested:${newAppointment._id}`
            })
            return res.json({ success: true, message: 'Appointment request submitted.', appointmentId: newAppointment._id })
        } finally {
            await session.endSession()
        }

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

// API to cancel appointment
const cancelAppointment = async (req, res) => {
    try {

        const { userId, appointmentId } = req.body
        const appointmentData = await appointmentModel.findOneAndUpdate(
            { _id: appointmentId, userId, cancelled: false },
            {
                $set: { cancelled: true, status: 'Cancelled' },
                $push: {
                    statusHistory: {
                        status: 'Cancelled',
                        changedByRole: 'patient',
                        changedById: String(userId),
                        reason: 'Cancelled by patient',
                        changedAt: new Date()
                    }
                }
            },
            { new: false }
        )
        if (!appointmentData) {
            return res.status(404).json({ success: false, message: 'Appointment not found or already cancelled.' })
        }

        if (appointmentData.slotId) {
            await slotModel.updateOne(
                { _id: appointmentData.slotId, bookedBy: userId },
                { $set: { isBooked: false, bookedBy: null, updatedAt: Date.now() } }
            )
        }

        const doctorData = await doctorModel.findById(appointmentData.docId).select('slots_booked')
        if (doctorData?.slots_booked?.[appointmentData.slotDate]) {
            doctorData.slots_booked[appointmentData.slotDate] = doctorData.slots_booked[appointmentData.slotDate].filter((time) => time !== appointmentData.slotTime)
            await doctorModel.findByIdAndUpdate(appointmentData.docId, { slots_booked: doctorData.slots_booked })
        }

        return res.json({ success: true, message: 'Appointment cancelled.' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to reschedule an appointment
const rescheduleAppointment = async (req, res) => {
    try {
        const { userId, appointmentId, slotDate, slotTime } = req.body
        if (!appointmentId || !slotDate || !slotTime) {
            return res.status(400).json({ success: false, message: 'Appointment, date and time are required.' })
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(slotDate) || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(slotTime)) {
            return res.status(400).json({ success: false, message: 'Select a valid future date and time.' })
        }
        const nextStart = new Date(`${slotDate}T${slotTime}:00`)
        if (Number.isNaN(nextStart.getTime()) || nextStart.getTime() <= Date.now()) {
            return res.status(400).json({ success: false, message: 'Rescheduled appointment date and time must be in the future.' })
        }

        const original = await appointmentModel.findOne({ _id: appointmentId, userId, cancelled: false })
        if (!original) {
            return res.status(404).json({ success: false, message: 'Appointment not found or already cancelled.' })
        }
        const currentStatus = statusFromLegacyFlags(original)
        if (!canTransitionAppointment(currentStatus, 'Rescheduled', 'patient')) {
            return res.status(409).json({ success: false, message: `Appointment cannot be rescheduled from ${currentStatus}.` })
        }

        const slotConsultationType = original.consultationType === 'video'
            ? 'video'
            : original.consultationType === 'same-day'
                ? 'same-day'
                : 'in-clinic'

        const session = await mongoose.startSession()
        let replacement
        try {
            await session.withTransaction(async () => {
                const newSlot = await slotModel.findOneAndUpdate(
                    { docId: original.docId, date: slotDate, time: slotTime, consultationType: slotConsultationType, isBooked: false },
                    { $set: { isBooked: true, bookedBy: userId, updatedAt: Date.now() } },
                    { new: true, session }
                )
                if (!newSlot) {
                    const conflict = new Error('The selected reschedule slot is no longer available.')
                    conflict.statusCode = 409
                    throw conflict
                }

                const replacementSlotDate = `${slotDate.split('-')[2]}_${Number(slotDate.split('-')[1])}_${slotDate.split('-')[0]}`
                const existingAppointments = await appointmentModel.find(
                    { _id: { $ne: original._id }, docId: original.docId, slotDate: replacementSlotDate, cancelled: false },
                    null,
                    { session }
                )
                if (existingAppointments.some((appointment) =>
                    doAppointmentRangesOverlap(
                        slotTime,
                        Number(original.treatmentDurationMinutes || 30),
                        appointment.slotTime,
                        Number(appointment.treatmentDurationMinutes || 30)
                    )
                )) {
                    const conflict = new Error('The selected reschedule time overlaps an existing booking.')
                    conflict.statusCode = 409
                    throw conflict
                }

                const replacementData = original.toObject()
                delete replacementData._id
                delete replacementData.__v
                replacementData.slotId = String(newSlot._id)
                replacementData.slotDate = `${slotDate.split('-')[2]}_${Number(slotDate.split('-')[1])}_${slotDate.split('-')[0]}`
                replacementData.slotTime = slotTime
                replacementData.cancelled = false
                replacementData.isCompleted = false
                replacementData.hasReview = false
                replacementData.review = {}
                replacementData.status = 'Requested'
                replacementData.rescheduledFrom = String(original._id)
                replacementData.rescheduledTo = null
                replacementData.date = Date.now()
                replacementData.statusHistory = [{
                    status: 'Requested',
                    changedByRole: 'patient',
                    changedById: String(userId),
                    reason: 'Appointment rescheduled',
                    changedAt: new Date()
                }]

                replacement = await appointmentModel.create([replacementData], { session }).then((appointments) => appointments[0])

                await appointmentModel.updateOne(
                    { _id: original._id, userId },
                    {
                        $set: { cancelled: true, status: 'Rescheduled', rescheduledTo: String(replacement._id) },
                        $push: {
                            statusHistory: {
                                status: 'Rescheduled',
                                changedByRole: 'patient',
                                changedById: String(userId),
                                reason: 'Patient rescheduled the appointment',
                                changedAt: new Date()
                            }
                        }
                    },
                    { session }
                )

                if (original.slotId) {
                    await slotModel.updateOne(
                        { _id: original.slotId, docId: original.docId, bookedBy: userId },
                        { $set: { isBooked: false, bookedBy: null, updatedAt: Date.now() } },
                        { session }
                    )
                }
            })
            return res.json({ success: true, message: 'Appointment rescheduled.', appointmentId: replacement._id })
        } finally {
            await session.endSession()
        }
    } catch (error) {
        console.log(error)
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode ? error.message : 'Unable to reschedule the appointment.'
        })
    }
}

// API to get user appointments for frontend my-appointments page
const listAppointment = async (req, res) => {
    try {

        const { userId } = req.body
        const appointments = await appointmentModel.find({ userId })
        const safeAppointments = appointments.map((appointment) => {
            const item = appointment.toObject()
            if (!item.payment) {
                item.docData = { ...item.docData }
                delete item.docData.phoneNumber
                delete item.docData.clinicAddress
                if (item.docData.address) {
                    item.docData.address = { taluka: item.docData.address.taluka, village: item.docData.address.village }
                }
            }
            return item
        })

        res.json({ success: true, appointments: safeAppointments })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to make payment of appointment using razorpay
const paymentRazorpay = async (req, res) => {
    try {

        if (!razorpayInstance) {
            return res.json({ success: false, message: 'Razorpay is not configured' })
        }

        const { appointmentId } = req.body
        const appointmentData = await appointmentModel.findOne({ _id: appointmentId, userId: req.body.userId })

        if (!appointmentData || appointmentData.cancelled) {
            return res.json({ success: false, message: 'Appointment Cancelled or not found' })
        }
        if (appointmentData.docData?.isDemo) {
            return res.json({ success: false, message: 'Payments are disabled for demo-provider appointments.' })
        }

        // creating options for razorpay payment
        const options = {
            amount: appointmentData.amount * 100,
            currency: process.env.CURRENCY,
            receipt: appointmentId,
        }

        // creation of an order
        const order = await razorpayInstance.orders.create(options)

        res.json({ success: true, order })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to verify payment of razorpay
const verifyRazorpay = async (req, res) => {
    try {
        if (!razorpayInstance) {
            return res.json({ success: false, message: 'Razorpay is not configured' })
        }

        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.json({ success: false, message: 'Invalid payment response' })
        }

        const generatedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex')

        const isValid = crypto.timingSafeEqual(
            Buffer.from(generatedSignature),
            Buffer.from(razorpay_signature)
        )

        if (!isValid) {
            return res.json({ success: false, message: 'Invalid signature' })
        }

        const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id)

        if (orderInfo && orderInfo.status === 'paid') {
            const paymentRecorded = await markAppointmentPaid(orderInfo.receipt, req.body.userId)
            if (!paymentRecorded) return res.json({ success: false, message: 'Appointment not found' })
            return res.json({ success: true, message: 'Payment Successful' })
        }

        return res.json({ success: false, message: 'Payment Failed' })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to make payment of appointment using Stripe
const paymentStripe = async (req, res) => {
    try {

        if (!stripeInstance) {
            return res.json({ success: false, message: 'Stripe is not configured' })
        }

        const { appointmentId } = req.body
        const { origin } = req.headers

        const appointmentData = await appointmentModel.findOne({ _id: appointmentId, userId: req.body.userId })

        if (!appointmentData || appointmentData.cancelled) {
            return res.json({ success: false, message: 'Appointment Cancelled or not found' })
        }
        if (appointmentData.docData?.isDemo) {
            return res.json({ success: false, message: 'Payments are disabled for demo-provider appointments.' })
        }

        const currency = process.env.CURRENCY.toLocaleLowerCase()

        const line_items = [{
            price_data: {
                currency,
                product_data: {
                    name: "Appointment Fees"
                },
                unit_amount: appointmentData.amount * 100
            },
            quantity: 1
        }]

        const session = await stripeInstance.checkout.sessions.create({
            success_url: `${origin}/verify?success=true&appointmentId=${appointmentData._id}&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${origin}/verify?success=false&appointmentId=${appointmentData._id}`,
            client_reference_id: String(appointmentData._id),
            line_items: line_items,
            mode: 'payment',
        })

        res.json({ success: true, session_url: session.url });

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

const verifyStripe = async (req, res) => {
    try {

        const { appointmentId, success, sessionId } = req.body

        if (success === "true" && sessionId && stripeInstance) {
            const session = await stripeInstance.checkout.sessions.retrieve(sessionId)
            const appointment = await appointmentModel.findOne({ _id: appointmentId, userId: req.body.userId })
            const expectedAmount = appointment ? Math.round(appointment.amount * 100) : null
            if (!appointment || appointment.docData?.isDemo || session.payment_status !== 'paid' || session.client_reference_id !== String(appointmentId) || session.amount_total !== expectedAmount) {
                return res.json({ success: false, message: 'Payment could not be verified' })
            }
            const paymentRecorded = await markAppointmentPaid(appointmentId, req.body.userId)
            if (!paymentRecorded) return res.json({ success: false, message: 'Appointment not found' })
            return res.json({ success: true, message: 'Payment Successful' })
        }

        res.json({ success: false, message: 'Payment Failed' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

// API to add patient review for a provider
const addReview = async (req, res) => {
    try {
        const { userId, docId, appointmentId, rating, comment } = req.body

        if (!userId || !docId || !appointmentId || !rating) {
            return res.json({ success: false, message: 'Missing review details' })
        }

        const cleanRating = Number(rating)
        if (cleanRating < 1 || cleanRating > 5) {
            return res.json({ success: false, message: 'Rating must be between 1 and 5' })
        }

        const appointmentExists = await appointmentModel.findOne({
            _id: appointmentId,
            userId,
            docId,
            isCompleted: true,
            cancelled: false
        })

        if (!appointmentExists) {
            return res.json({ success: false, message: 'You can only review a physiotherapist after booking with them.' })
        }

        const doctor = await doctorModel.findById(docId)
        if (!doctor) {
            return res.json({ success: false, message: 'Provider not found' })
        }

        const userData = await userModel.findById(userId).select('-password')
        const reviewComment = comment ? comment.trim() : ''

        const existingReviewIndex = (doctor.reviews || []).findIndex(item => item.userId === userId)
        const newReview = {
            userId,
            userName: userData?.name || 'Patient',
            rating: cleanRating,
            comment: reviewComment,
            createdAt: new Date()
        }

        const existingReviews = doctor.reviews || []
        if (existingReviewIndex >= 0) {
            existingReviews[existingReviewIndex] = newReview
        } else {
            existingReviews.push(newReview)
        }

        const totalReviews = existingReviews.length
        const avgRating = totalReviews
            ? Number((existingReviews.reduce((sum, item) => sum + Number(item.rating), 0) / totalReviews).toFixed(1))
            : 0

        doctor.reviews = existingReviews
        doctor.avgRating = avgRating
        doctor.totalReviews = totalReviews
        await doctor.save()

        res.json({ success: true, message: 'Review submitted successfully', avgRating, totalReviews, review: newReview })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to fetch doctor review list
const getDoctorReviews = async (req, res) => {
    try {
        const { docId } = req.params
        const doctor = await doctorModel.findById(docId).select('reviews avgRating totalReviews name speciality')

        if (!doctor) {
            return res.json({ success: false, message: 'Provider not found' })
        }

        res.json({
            success: true,
            reviews: doctor.reviews || [],
            avgRating: doctor.avgRating || 0,
            totalReviews: doctor.totalReviews || 0,
            name: doctor.name,
            speciality: doctor.speciality
        })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

export {
    loginUser,
    registerUser,
    getProfile,
    updateProfile,
    bookAppointment,
    listAppointment,
    cancelAppointment,
    paymentRazorpay,
    verifyRazorpay,
    paymentStripe,
    verifyStripe,
    addReview,
    getDoctorReviews,
    rescheduleAppointment
}