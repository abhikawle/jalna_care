import jwt from "jsonwebtoken";
import appointmentModel from "../models/appointmentModel.js";
import doctorModel from "../models/doctorModel.js";
import bcrypt from "bcrypt";
import validator from "validator";
import { v2 as cloudinary } from "cloudinary";
import userModel from "../models/userModel.js";
import slotModel from "../models/slotModel.js";
import { createNotification } from "../utils/notifications.js";
import { normalizeVerificationStatus, canTransitionVerification } from "../utils/professionalVerification.js";
import { canTransitionAppointment, statusFromLegacyFlags } from "../utils/appointmentLifecycle.js";

// API for admin login
const loginAdmin = async (req, res) => {
    try {

        const { email, password } = req.body

        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            const token = jwt.sign({ role: 'admin', email: process.env.ADMIN_EMAIL }, process.env.JWT_SECRET, { expiresIn: '8h' })
            res.json({ success: true, token })
        } else {
            res.json({ success: false, message: "Invalid credentials" })
        }

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}


// API to get all appointments list
const appointmentsAdmin = async (req, res) => {
    try {

        const appointments = await appointmentModel.find({})
        const today = new Date()
        const todaySlotDate = `${today.getDate()}_${today.getMonth() + 1}_${today.getFullYear()}`
        res.json({ success: true, appointments })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

// API for appointment cancellation
const appointmentCancel = async (req, res) => {
    try {

        const { appointmentId } = req.body
        const appointment = await appointmentModel.findOneAndUpdate(
            { _id: appointmentId, cancelled: false },
            {
                $set: { cancelled: true, status: 'Cancelled' },
                $push: {
                    statusHistory: {
                        status: 'Cancelled',
                        changedByRole: 'admin',
                        changedById: 'admin',
                        reason: 'Cancelled by administrator',
                        changedAt: new Date()
                    }
                }
            },
            { new: false }
        )
        if (!appointment) {
            return res.status(404).json({ success: false, message: 'Appointment not found or already cancelled.' })
        }
        if (appointment.slotId) {
            await slotModel.updateOne(
                { _id: appointment.slotId, docId: appointment.docId, bookedBy: appointment.userId },
                { $set: { isBooked: false, bookedBy: null, updatedAt: Date.now() } }
            )
        }
        const doctor = await doctorModel.findById(appointment.docId).select('slots_booked')
        if (doctor?.slots_booked?.[appointment.slotDate]) {
            doctor.slots_booked[appointment.slotDate] = doctor.slots_booked[appointment.slotDate].filter((time) => time !== appointment.slotTime)
            await doctorModel.findByIdAndUpdate(appointment.docId, { slots_booked: doctor.slots_booked })
        }

        return res.json({ success: true, message: 'Appointment cancelled.' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

// API for adding Doctor
const addDoctor = async (req, res) => {

    try {

        const { name, email, password, speciality, degree, experience, about, fees, address } = req.body
        const imageFile = req.file

        // checking for all data to add doctor
        if (!name || !email || !password || !speciality || !degree || !experience || !about || !fees || !address) {
            return res.json({ success: false, message: "Missing Details" })
        }

        // validating email format
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" })
        }

        // validating strong password
        if (password.length < 8) {
            return res.json({ success: false, message: "Please enter a strong password" })
        }

        // hashing user password
        const salt = await bcrypt.genSalt(10); // the more no. round the more time it will take
        const hashedPassword = await bcrypt.hash(password, salt)

        // upload image to cloudinary
        const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: "image" })
        const imageUrl = imageUpload.secure_url

        const parsedAddress = typeof address === 'string' ? JSON.parse(address) : address

        const doctorData = {
            name,
            email,
            image: imageUrl,
            password: hashedPassword,
            speciality,
            degree,
            experience,
            about,
            fees,
            address: parsedAddress,
            clinicName: name,
            clinicAddress: parsedAddress,
            providerType: 'individual',
            consultationModes: ['in-clinic', 'home-visit'],
            homeVisitAvailable: true,
            verificationStatus: 'pending',
            isVerified: false,
            date: Date.now()
        }

        const newDoctor = new doctorModel(doctorData)
        await newDoctor.save()
        res.json({ success: true, message: 'Physiotherapist Added' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to get all doctors list for admin panel
const allDoctors = async (req, res) => {
    try {

        const doctors = await doctorModel.find({}).select('-password')
        res.json({ success: true, doctors })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to get dashboard data for admin panel
const adminDashboard = async (req, res) => {
    try {

        const doctors = await doctorModel.find({})
        const users = await userModel.find({})
        const appointments = await appointmentModel.find({})
        const today = new Date()
        const todaySlotDate = `${today.getDate()}_${today.getMonth() + 1}_${today.getFullYear()}`

        const dashData = {
            doctors: doctors.length,
            appointments: appointments.length,
            patients: users.length,
            verifiedDoctors: doctors.filter((doctor) =>
                (doctor.verificationStatus === 'verified' || doctor.verificationStatus === 'Approved') &&
                doctor.isVerified &&
                doctor.active !== false
            ).length,
            pendingDoctors: doctors.filter((doctor) =>
                ['pending','Pending Verification','Under Review','Additional Information Required'].includes(doctor.verificationStatus)
            ).length,
            homeVisitProviders: doctors.length,
            todaysAppointments: appointments.filter((appointment) => appointment.slotDate === todaySlotDate && !appointment.cancelled).length,
            latestAppointments: appointments.reverse()
        }

        res.json({ success: true, dashData })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to update provider verification status (JalnaCare feature)
const updateProviderVerification = async (req, res) => {
    try {

        const { docId, verificationStatus, rejectionReason } = req.body

        if (!docId || !verificationStatus) {
            return res.json({ success: false, message: "Missing Details" })
        }

        const validStatuses = ['pending','verified','rejected','suspended','Draft','Pending Verification','Under Review','Additional Information Required','Approved','Rejected','Suspended']
        if (!validStatuses.includes(verificationStatus)) {
            return res.json({ success: false, message: "Invalid verification status" })
        }
        if (['rejected','Rejected'].includes(verificationStatus) && !rejectionReason?.trim()) {
            return res.json({ success: false, message: "A rejection reason is required" })
        }
        const normalizedStatus = {
            pending: 'Pending Verification',
            verified: 'Approved',
            rejected: 'Rejected',
            suspended: 'Suspended'
        }[verificationStatus] || verificationStatus
        const doctor = await doctorModel.findById(docId).select('verificationStatus')
        if (!doctor) return res.status(404).json({ success: false, message: 'Physiotherapist not found.' })
        const currentStatus = normalizeVerificationStatus(doctor.verificationStatus)
        if (!canTransitionVerification(currentStatus, normalizedStatus, 'admin') &&
            !(currentStatus === normalizedStatus)) {
            return res.status(409).json({
                success: false,
                message: `Cannot change professional verification from ${currentStatus} to ${normalizedStatus}.`
            })
        }
        const approved = normalizedStatus === 'Approved'
        const active = approved

        const updateData = {
            verificationStatus: normalizedStatus,
            isVerified: approved,
            active,
            verificationDate: approved ? new Date() : null,
            rejectionReason: normalizedStatus === 'Rejected' ? (rejectionReason || '') : '',
            $push: {
                verificationHistory: {
                    status: normalizedStatus,
                    reason: normalizedStatus === 'Rejected'
                        ? String(rejectionReason || '').trim()
                        : normalizedStatus === 'Additional Information Required'
                            ? 'Additional information required'
                            : '',
                    adminId: String(req.body.adminId || 'admin'),
                    at: new Date()
                }
            }
        }

        await doctorModel.findByIdAndUpdate(docId, updateData)
        await createNotification({
            recipientRole: 'doctor',
            recipientId: String(docId),
            type: `professional-verification-${normalizedStatus.toLowerCase().replace(/\s+/g,'-')}`,
            title: 'Professional verification update',
            message: normalizedStatus === 'Approved'
                ? 'Your professional application has been approved.'
                : normalizedStatus === 'Rejected'
                    ? 'Your professional application was rejected. Review the reason provided.'
                    : normalizedStatus === 'Suspended'
                        ? 'Your professional account has been suspended.'
                        : `Your professional verification status is ${normalizedStatus}.`,
            dedupeKey: `professional-verification:${docId}:${normalizedStatus}`
        })
        res.json({ success: true, message: 'Provider verification status updated' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to get pending provider applications
const getPendingProviders = async (req, res) => {
    try {

        const pendingDoctors = await doctorModel.find({
            verificationStatus: { $in: ['pending','Pending Verification','Under Review','Additional Information Required'] }
        }).select('-password')
        res.json({ success: true, providers: pendingDoctors })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

const updateAppointmentStatusAdmin = async (req, res) => {
    try {
        const { appointmentId, status, reason = '' } = req.body
        if (!appointmentId || !status) {
            return res.status(400).json({ success: false, message: 'Appointment and status are required.' })
        }
        const appointment = await appointmentModel.findById(appointmentId)
        if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' })
        const currentStatus = statusFromLegacyFlags(appointment)
        if (!canTransitionAppointment(currentStatus, status, 'admin')) {
            return res.status(409).json({ success: false, message: `Cannot change appointment status from ${currentStatus} to ${status}.` })
        }
        const update = {
            status,
            $push: {
                statusHistory: {
                    status,
                    changedByRole: 'admin',
                    changedById: 'admin',
                    reason: String(reason).trim().slice(0, 500),
                    changedAt: new Date()
                }
            }
        }
        if (status === 'Completed') update.isCompleted = true
        if (['Cancelled', 'Rejected', 'Expired'].includes(status)) update.cancelled = true
        await appointmentModel.findByIdAndUpdate(appointmentId, update)
        await createNotification({
            recipientRole: 'patient',
            recipientId: String(appointment.userId),
            type: `appointment-${status.toLowerCase().replace(/\s+/g,'-')}`,
            title: 'Appointment status updated',
            message: `Your appointment status is now ${status}.`,
            dedupeKey: `admin-appointment-status:${appointmentId}:${status}`
        })
        return res.json({ success: true, message: 'Appointment status updated.', status })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: 'Unable to update appointment status.' })
    }
}

export {
    loginAdmin,
    appointmentsAdmin,
    appointmentCancel,
    addDoctor,
    allDoctors,
    adminDashboard,
    updateProviderVerification,
    getPendingProviders,
    updateAppointmentStatusAdmin
}