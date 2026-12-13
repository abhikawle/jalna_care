import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";
import { v2 as cloudinary } from "cloudinary";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";
import slotModel from "../models/slotModel.js";
import districtModel from "../models/districtModel.js";
import talukaModel from "../models/talukaModel.js";
import mongoose from "mongoose";
import { doAppointmentRangesOverlap } from "../utils/appointmentScheduling.js";
import { createNotification } from "../utils/notifications.js";
import { canTransitionAppointment, statusFromLegacyFlags } from "../utils/appointmentLifecycle.js";

const parseObject = (value, fieldName) => {
    if (typeof value === 'object' && value !== null) return value
    try {
        return JSON.parse(value)
    } catch {
        const error = new Error(`Invalid ${fieldName}`)
        error.statusCode = 400
        throw error
    }
}

// Public provider application. Verification fields are deliberately not read from the request.
const registerDoctor = async (req, res) => {
    try {
        const { name, email, password, confirmPassword, phoneNumber, speciality, degree, experience, about, fees, clinicName, clinicLicenseNumber, providerType, sameDayAvailable, homeVisitAvailable, homeVisitFee, serviceRadius, latitude, longitude, gender, taluka, village } = req.body
        const imageFile = req.file

        if (!name || !email || !password || !speciality || !degree || !experience || !about || !fees || !clinicName || !phoneNumber || !req.body.address || !imageFile) {
            return res.status(400).json({ success: false, message: 'Please complete all required registration fields.' })
        }
        if (!validator.isEmail(email.trim())) {
            return res.status(400).json({ success: false, message: 'Please enter a valid email.' })
        }
        if (password.length < 8) {
            return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' })
        }
        if (confirmPassword !== undefined && password !== confirmPassword) {
            return res.status(400).json({ success: false, message: 'Passwords do not match.' })
        }
        if (!validator.isMobilePhone(phoneNumber.trim(), 'en-IN')) {
            return res.status(400).json({ success: false, message: 'Please enter a valid phone number.' })
        }
        if (gender && !['female', 'male'].includes(String(gender).toLowerCase())) {
            return res.status(400).json({ success: false, message: 'Please select a valid provider gender.' })
        }
        const hasLatitude = latitude !== undefined && latitude !== null && !(typeof latitude === 'string' && !latitude.trim())
        const hasLongitude = longitude !== undefined && longitude !== null && !(typeof longitude === 'string' && !longitude.trim())
        const latitudeNumber = typeof latitude === 'number' || typeof latitude === 'string' && latitude.trim() ? Number(latitude) : Number.NaN
        const longitudeNumber = typeof longitude === 'number' || typeof longitude === 'string' && longitude.trim() ? Number(longitude) : Number.NaN
        if (hasLatitude !== hasLongitude || hasLatitude && (!Number.isFinite(latitudeNumber) || latitudeNumber < -90 || latitudeNumber > 90 || !Number.isFinite(longitudeNumber) || longitudeNumber < -180 || longitudeNumber > 180)) {
            return res.status(400).json({ success: false, message: 'Please provide valid clinic coordinates.' })
        }
        if (!Number.isFinite(Number(fees)) || Number(fees) <= 0) {
            return res.status(400).json({ success: false, message: 'Consultation fees must be a valid amount.' })
        }
        if (!/^\d+(?:\s+years?)?$/i.test(String(experience).trim())) {
            return res.status(400).json({ success: false, message: 'Experience must be a valid number of years.' })
        }
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(imageFile.mimetype) || imageFile.size > 5 * 1024 * 1024) {
            return res.status(400).json({ success: false, message: 'Profile image must be JPG, PNG, or WebP and under 5 MB.' })
        }

        const existingDoctor = await doctorModel.findOne({ email: email.trim().toLowerCase() })
        if (existingDoctor) {
            return res.status(409).json({ success: false, message: 'An account with this email already exists.' })
        }

        const address = parseObject(req.body.address, 'address')
        const clinicAddress = req.body.clinicAddress ? parseObject(req.body.clinicAddress, 'clinic address') : address
        const allowedModes = ['in-clinic', 'video', 'home-visit', 'same-day']
        const consultationModes = (Array.isArray(req.body.consultationModes) ? req.body.consultationModes : [req.body.consultationModes])
            .filter((mode) => allowedModes.includes(mode))
        const district = req.body.district || address.district || address.city || taluka
        const selectedTaluka = req.body.district ? (req.body.taluka || address.taluka) : (address.taluka || district)
        const districtRecord = req.body.district ? await districtModel.findOne({ name: district }).select('_id') : null
        const validTaluka = !req.body.district || districtRecord && await talukaModel.exists({ districtId: districtRecord._id, name: selectedTaluka })
        if (!address.line1 || address.state !== 'Maharashtra' || !district || !validTaluka || !String(village || address.village || '').trim() || !address.zipcode || !consultationModes.length) {
            return res.status(400).json({ success: false, message: 'Please provide a complete address and consultation mode.' })
        }
        address.city = district
        address.district = district
        address.taluka = selectedTaluka || district

        const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: 'image' })
        const hashedPassword = await bcrypt.hash(password, 10)
        const newDoctor = new doctorModel({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            image: imageUpload.secure_url,
            speciality: speciality.trim(),
            degree: degree.trim(),
            experience: String(experience).trim(),
            about: about.trim(),
            fees: Number(fees),
            address,
            district,
            taluka: address.taluka,
            clinicName: clinicName.trim(),
            clinicLicenseNumber: clinicLicenseNumber?.trim() || '',
            clinicAddress,
            phoneNumber: phoneNumber.trim(),
            providerType: ['individual', 'clinic'].includes(providerType) ? providerType : 'individual',
            gender: gender ? String(gender).toLowerCase() : '',
            consultationModes: Array.from(new Set([...consultationModes, 'home-visit'])),
            homeVisitAvailable: true,
            homeVisitFee: Number(homeVisitFee) || 0,
            serviceRadius: Number(serviceRadius) || 0,
            latitude: hasLatitude ? latitudeNumber : null,
            longitude: hasLongitude ? longitudeNumber : null,
            ...(hasLatitude ? { location: { type: 'Point', coordinates: [longitudeNumber, latitudeNumber] } } : {}),
            sameDayAvailable: sameDayAvailable === true || sameDayAvailable === 'true',
            verificationStatus: 'Pending Verification',
            active: false,
            isVerified: false,
            verificationDate: null,
            rejectionReason: '',
            available: true,
            slots_booked: {},
            reviews: [],
            avgRating: 0,
            totalReviews: 0,
            date: Date.now()
        })
        await newDoctor.save()

        return res.status(201).json({ success: true, message: 'Physiotherapist registration submitted successfully. Waiting for admin verification.' })
    } catch (error) {
        console.log(error)
        return res.status(error.statusCode || 500).json({ success: false, message: error.statusCode ? error.message : 'Unable to submit physiotherapist registration.' })
    }
}

// API for doctor Login 
const loginDoctor = async (req, res) => {

    try {

        const { email, password } = req.body
        const user = await doctorModel.findOne({ email })

        if (!user) {
            return res.json({ success: false, message: "Invalid credentials" })
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (isMatch) {
            const token = jwt.sign({ id: user._id, role: 'doctor' }, process.env.JWT_SECRET, { expiresIn: '1h' })
            res.json({ success: true, token })
        } else {
            res.json({ success: false, message: "Invalid credentials" })
        }


    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to get doctor appointments for doctor panel
const appointmentsDoctor = async (req, res) => {
    try {

        const { docId } = req.body
        const appointments = await appointmentModel.find({ docId })

        res.json({ success: true, appointments })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to cancel appointment for doctor panel
const appointmentCancel = async (req, res) => {
    try {

        const { docId, appointmentId } = req.body
        const appointmentData = await appointmentModel.findOneAndUpdate(
            { _id: appointmentId, docId, cancelled: false },
            {
                $set: { cancelled: true, status: 'Cancelled' },
                $push: {
                    statusHistory: {
                        status: 'Cancelled',
                        changedByRole: 'doctor',
                        changedById: String(docId),
                        reason: 'Cancelled by physiotherapist',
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
                { _id: appointmentData.slotId, docId, bookedBy: appointmentData.userId },
                { $set: { isBooked: false, bookedBy: null, updatedAt: Date.now() } }
            )
        }
        const doctorData = await doctorModel.findById(docId).select('slots_booked')
        if (doctorData?.slots_booked?.[appointmentData.slotDate]) {
            doctorData.slots_booked[appointmentData.slotDate] = doctorData.slots_booked[appointmentData.slotDate].filter((time) => time !== appointmentData.slotTime)
            await doctorModel.findByIdAndUpdate(docId, { slots_booked: doctorData.slots_booked })
        }
        return res.json({ success: true, message: 'Appointment cancelled.' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

// API to mark appointment completed for doctor panel
const appointmentComplete = async (req, res) => {
    try {

        const { docId, appointmentId } = req.body

        const doctor = await doctorModel.findOne({
            _id: docId,
            $or: [
                { verificationStatus: 'verified', isVerified: true },
                { verificationStatus: 'Approved', isVerified: true }
            ],
            active: { $ne: false }
        }).select('_id')
        if (!doctor) return res.status(403).json({ success: false, message: 'Only approved physiotherapists can manage appointments.' })
        const appointmentData = await appointmentModel.findById(appointmentId)
        if (appointmentData && appointmentData.docId === docId) {
            await appointmentModel.findByIdAndUpdate(appointmentId, { isCompleted: true })
            return res.json({ success: true, message: 'Appointment Completed' })
        }

        res.json({ success: false, message: 'Appointment Cancelled' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

// API to get all doctors list for Frontend
const doctorList = async (req, res) => {
    try {

        const doctors = await doctorModel.find({
            $or: [
                { verificationStatus: 'verified', isVerified: true },
                { verificationStatus: 'Approved', isVerified: true }
            ],
            active: { $ne: false },
            isDemo: { $ne: true },
            speciality: { $regex: 'physiotherap', $options: 'i' }
        }).select('name image speciality degree experience about available fees address.city address.district address.taluka address.village district taluka verificationStatus clinicName consultationModes homeVisitAvailable homeVisitFee sameDayAvailable avgRating totalReviews isVerified')
        res.json({ success: true, doctors })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

// API to change doctor availablity for Admin and Doctor Panel
const changeAvailablity = async (req, res) => {
    try {

        const { docId } = req.body

        const docData = await doctorModel.findById(docId)
        await doctorModel.findByIdAndUpdate(docId, { available: !docData.available })
        res.json({ success: true, message: 'Availablity Changed' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to get doctor profile for  Doctor Panel
const doctorProfile = async (req, res) => {
    try {

        const { docId } = req.body
        const profileData = await doctorModel.findById(docId).select('-password')

        res.json({ success: true, profileData })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to update doctor profile data from  Doctor Panel
const updateDoctorProfile = async (req, res) => {
    try {

        const { docId, fees, address, available, about, clinicName, clinicLicenseNumber, clinicAddress, consultationModes, sameDayAvailable, homeVisitAvailable, homeVisitFee, serviceRadius } = req.body

        const updateData = { fees, address, available, about, homeVisitAvailable: true }
        
        // Update clinic info if provided
        if (clinicName) updateData.clinicName = clinicName
        if (clinicLicenseNumber !== undefined) updateData.clinicLicenseNumber = clinicLicenseNumber
        if (clinicAddress) updateData.clinicAddress = clinicAddress
        if (homeVisitFee !== undefined) updateData.homeVisitFee = homeVisitFee
        
        // Update consultation modes if provided
        if (consultationModes && Array.isArray(consultationModes)) {
            updateData.consultationModes = Array.from(new Set([...consultationModes, 'home-visit']))
        }
        
        // Update same-day availability if provided
        if (sameDayAvailable !== undefined) {
            updateData.sameDayAvailable = sameDayAvailable
        }
        if (serviceRadius !== undefined) {
            const radius = Number(serviceRadius)
            if (!Number.isFinite(radius) || radius < 1 || radius > 100) {
                return res.status(400).json({ success: false, message: 'Service radius must be between 1 and 100 km.' })
            }
            updateData.serviceRadius = radius
        }

        await doctorModel.findByIdAndUpdate(docId, updateData)

        res.json({ success: true, message: 'Profile Updated' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to get dashboard data for doctor panel
const doctorDashboard = async (req, res) => {
    try {

        const { docId } = req.body

        const appointments = await appointmentModel.find({ docId })
        const docData = await doctorModel.findById(docId)

        let earnings = 0
        let sameDayAppointments = 0
        let videoAppointments = 0
        let inClinicAppointments = 0
        let urgentAppointments = 0
        let homeVisitAppointments = 0
        const today = new Date()
        const todaySlotDate = `${today.getDate()}_${today.getMonth() + 1}_${today.getFullYear()}`
        const todaysPatients = new Set()

        appointments.map((item) => {
            if (item.payment) earnings += Number(item.physiotherapistEarnings) || item.amount
            if (item.isUrgent) {
                urgentAppointments++
            }
            if (item.consultationType === 'home-visit') homeVisitAppointments++
            if (item.slotDate === todaySlotDate && !item.cancelled) todaysPatients.add(item.userId)
            if (item.consultationType === 'same-day') {
                sameDayAppointments++
            } else if (item.consultationType === 'video') {
                videoAppointments++
            } else if (item.consultationType === 'in-clinic') {
                inClinicAppointments++
            }
        })

        let patients = []

        appointments.map((item) => {
            if (!patients.includes(item.userId)) {
                patients.push(item.userId)
            }
        })



        const dashData = {
            earnings,
            appointments: appointments.length,
            patients: patients.length,
            latestAppointments: appointments.reverse(),
            sameDayAppointments,
            videoAppointments,
            inClinicAppointments,
            urgentAppointments,
            homeVisitAppointments,
            todaysPatients: todaysPatients.size,
            consultationModes: docData.consultationModes || ['in-clinic'],
            sameDayAvailable: docData.sameDayAvailable || false,
            avgRating: docData.avgRating || 0
        }

        res.json({ success: true, dashData })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

let geoPointBackfillPromise

const backfillDoctorGeoPoints = async () => {
    if (!geoPointBackfillPromise) {
        geoPointBackfillPromise = (async () => {
            const doctors = await doctorModel.find({
                'location.coordinates': { $exists: false },
                latitude: { $type: 'number', $gte: -90, $lte: 90 },
                longitude: { $type: 'number', $gte: -180, $lte: 180 },
            }).select('_id latitude longitude').lean()
            if (doctors.length) {
                await doctorModel.bulkWrite(doctors.map(({ _id, latitude, longitude }) => ({
                    updateOne: {
                        filter: { _id, 'location.coordinates': { $exists: false } },
                        update: { $set: { location: { type: 'Point', coordinates: [longitude, latitude] } } },
                    },
                })))
            }
        })().catch((error) => {
            geoPointBackfillPromise = null
            throw error
        })
    }
    await geoPointBackfillPromise
}

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// API to search and filter providers (JalnaCare discovery feature)
const searchProviders = async (req, res) => {
    try {

        const { query, speciality, sortBy, page = 1, limit = 10, district, taluka, gender, minExperience, maxExperience, latitude, longitude, language, availability } = req.body
        const hasLatitude = latitude !== undefined && latitude !== null && !(typeof latitude === 'string' && !latitude.trim())
        const hasLongitude = longitude !== undefined && longitude !== null && !(typeof longitude === 'string' && !longitude.trim())
        const latitudeNumber = typeof latitude === 'number' || typeof latitude === 'string' && latitude.trim() ? Number(latitude) : Number.NaN
        const longitudeNumber = typeof longitude === 'number' || typeof longitude === 'string' && longitude.trim() ? Number(longitude) : Number.NaN
        if (hasLatitude !== hasLongitude || hasLatitude && (!Number.isFinite(latitudeNumber) || latitudeNumber < -90 || latitudeNumber > 90 || !Number.isFinite(longitudeNumber) || longitudeNumber < -180 || longitudeNumber > 180)) {
            return res.status(400).json({ success: false, message: 'Valid latitude and longitude are required for nearby search.' })
        }
        if (query !== undefined && (typeof query !== 'string' || query.length > 100) ||
            speciality !== undefined && (typeof speciality !== 'string' || speciality.length > 100) ||
            district !== undefined && (typeof district !== 'string' || district.length > 100) ||
            taluka !== undefined && (typeof taluka !== 'string' || taluka.length > 100)) {
            return res.status(400).json({ success: false, message: 'Search filters must be text of at most 100 characters.' })
        }
        if (gender && !['female', 'male'].includes(String(gender).toLowerCase())) {
            return res.status(400).json({ success: false, message: 'Please select a valid provider gender.' })
        }
        const validBooleanFilter = (value) => value === undefined || typeof value === 'boolean' || value === 'true' || value === 'false'
        if (!validBooleanFilter(req.body.homeVisitOnly) || !validBooleanFilter(req.body.clinicVisitOnly)) {
            return res.status(400).json({ success: false, message: 'Visit filters must be boolean values.' })
        }
        if (sortBy && !['rating', 'fee-low', 'fee-high', 'experience', 'distance', 'availability'].includes(sortBy)) {
            return res.status(400).json({ success: false, message: 'Please select a valid sort order.' })
        }
        const minimumExperience = minExperience === undefined || minExperience === '' ? null : Number(minExperience)
        const maximumExperience = maxExperience === undefined || maxExperience === '' ? null : Number(maxExperience)
        if ((minimumExperience !== null && (!Number.isFinite(minimumExperience) || minimumExperience < 0)) || (maximumExperience !== null && (!Number.isFinite(maximumExperience) || maximumExperience < 0))) {
            return res.status(400).json({ success: false, message: 'Experience filters must be non-negative numbers.' })
        }

        let filter = {
            $or: [
                { verificationStatus: 'verified', isVerified: true },
                { verificationStatus: 'Approved', isVerified: true }
            ],
            active: { $ne: false },
            isDemo: { $ne: true },
            speciality: { $regex: 'physiotherap', $options: 'i' }
        }
        const conditions = []

        // Search by name or clinic name
        if (query) {
            const escapedQuery = escapeRegex(query)
            conditions.push({ $or: [
                { name: { $regex: escapedQuery, $options: 'i' } },
                { clinicName: { $regex: escapedQuery, $options: 'i' } },
                { about: { $regex: escapedQuery, $options: 'i' } }
            ] })
        }

        // Filter by speciality
        if (speciality) {
            filter.speciality = { $regex: escapeRegex(speciality), $options: 'i' }
        }

        // Filter by verification if explicitly requested
        filter.isVerified = true

        if (req.body.homeVisitOnly === true || req.body.homeVisitOnly === 'true') filter.homeVisitAvailable = true
        if (req.body.clinicVisitOnly === true || req.body.clinicVisitOnly === 'true') filter.consultationModes = 'in-clinic'
        if (gender) filter.gender = String(gender).toLowerCase()
        if (language) filter.languages = String(language).trim()
        if (availability === 'available') filter.available = true
        if (district) {
            const districtAliases = {
                'Chhatrapati Sambhajinagar': ['Aurangabad'],
                Dharashiv: ['Osmanabad'],
                Ahilyanagar: ['Ahmednagar'],
            }
            const districtPattern = new RegExp(`^(?:${[district, ...(districtAliases[district] || [])].map(escapeRegex).join('|')})$`, 'i')
            conditions.push({ $or: [
                { district: districtPattern },
                { 'address.district': districtPattern },
                { 'address.city': districtPattern },
            ] })
        }
        if (taluka) {
            const talukaPattern = new RegExp(`^${escapeRegex(taluka)}$`, 'i')
            conditions.push({ $or: [{ taluka: talukaPattern }, { 'address.taluka': talukaPattern }] })
        }
        if (minimumExperience !== null || maximumExperience !== null) {
            const numericExperience = { $convert: { input: { $arrayElemAt: [{ $split: [{ $toString: '$experience' }, ' '] }, 0] }, to: 'double', onError: 0, onNull: 0 } }
            if (minimumExperience !== null) conditions.push({ $expr: { $gte: [numericExperience, minimumExperience] } })
            if (maximumExperience !== null) conditions.push({ $expr: { $lte: [numericExperience, maximumExperience] } })
        }
        if (conditions.length) filter.$and = conditions

        // Determine sort order
        let sortObj = { avgRating: -1, date: -1 } // Default: by rating, then newest
        if (sortBy === 'fee-low') {
            sortObj = { fees: 1 }
        } else if (sortBy === 'fee-high') {
            sortObj = { fees: -1 }
        } else if (sortBy === 'experience') {
            sortObj = { experience: -1 }
        } else if (sortBy === 'availability') {
            sortObj = { available: -1, date: -1 }
        } else if (sortBy === 'distance') {
            sortObj = { date: -1 }
        }

        const requestedPage = Number(page)
        const requestedLimit = Number(limit)
        if (!Number.isInteger(requestedPage) || requestedPage < 1 || !Number.isInteger(requestedLimit) || requestedLimit < 1) {
            return res.status(400).json({ success: false, message: 'Page and limit must be positive whole numbers.' })
        }
        const pageNumber = requestedPage
        const pageLimit = Math.min(100, requestedLimit)
        const skip = (pageNumber - 1) * pageLimit
        let providers
        let totalCount
        if (hasLatitude) {
            await backfillDoctorGeoPoints()
            const geoNearStage = {
                $geoNear: {
                    near: { type: 'Point', coordinates: [longitudeNumber, latitudeNumber] },
                    key: 'location',
                    distanceField: 'distanceMeters',
                    maxDistance: 15000,
                    spherical: true,
                    query: filter,
                },
            }
            const projection = { $project: {
                _id: 1,
                name: 1,
                image: 1,
                speciality: 1,
                degree: 1,
                experience: 1,
                about: 1,
                available: 1,
                fees: 1,
                'address.city': 1,
                'address.district': 1,
                'address.taluka': 1,
                'address.village': 1,
                district: 1,
                taluka: 1,
                verificationStatus: 1,
                clinicName: 1,
                consultationModes: 1,
                homeVisitAvailable: 1,
                homeVisitFee: 1,
                sameDayAvailable: 1,
                avgRating: 1,
                totalReviews: 1,
                isVerified: 1,
                distanceMeters: 1,
            } }
            const [results, countResults] = await Promise.all([
                doctorModel.aggregate([geoNearStage, { $skip: skip }, { $limit: pageLimit }, projection]),
                doctorModel.aggregate([geoNearStage, { $count: 'total' }]),
            ])
            providers = results
            totalCount = countResults[0]?.total || 0
        } else {
            providers = await doctorModel.find(filter)
                .select('name image speciality degree experience about available fees address.city address.district address.taluka address.village district taluka verificationStatus clinicName consultationModes homeVisitAvailable homeVisitFee sameDayAvailable avgRating totalReviews isVerified')
                .sort(sortObj)
                .skip(skip)
                .limit(pageLimit)
            totalCount = await doctorModel.countDocuments(filter)
        }

        res.json({
            success: true,
            providers,
            pagination: {
                page: pageNumber,
                limit: pageLimit,
                total: totalCount,
                pages: Math.ceil(totalCount / pageLimit)
            }
        })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

const rescheduleAppointmentDoctor = async (req, res) => {
    try {
        const { docId, appointmentId, slotDate, slotTime } = req.body
        if (!appointmentId || !slotDate || !slotTime ||
            !/^\d{4}-\d{2}-\d{2}$/.test(slotDate) ||
            !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(slotTime)) {
            return res.status(400).json({ success: false, message: 'Appointment, date and time are required.' })
        }
        const nextStart = new Date(`${slotDate}T${slotTime}:00`)
        if (Number.isNaN(nextStart.getTime()) || nextStart.getTime() <= Date.now()) {
            return res.status(400).json({ success: false, message: 'Rescheduled appointment date and time must be in the future.' })
        }

        const original = await appointmentModel.findOne({ _id: appointmentId, docId, cancelled: false })
        if (!original) return res.status(404).json({ success: false, message: 'Appointment not found or already cancelled.' })

        const currentStatus = statusFromLegacyFlags(original)
        if (!canTransitionAppointment(currentStatus, 'Rescheduled', 'doctor')) {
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
                    { docId, date: slotDate, time: slotTime, consultationType: slotConsultationType, isBooked: false },
                    { $set: { isBooked: true, bookedBy: original.userId, updatedAt: Date.now() } },
                    { new: true, session }
                )
                if (!newSlot) {
                    const conflict = new Error('The selected reschedule slot is no longer available.')
                    conflict.statusCode = 409
                    throw conflict
                }

                const replacementSlotDate = `${slotDate.split('-')[2]}_${Number(slotDate.split('-')[1])}_${slotDate.split('-')[0]}`
                const existingAppointments = await appointmentModel.find(
                    { _id: { $ne: original._id }, docId, slotDate: replacementSlotDate, cancelled: false },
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
                    changedByRole: 'doctor',
                    changedById: String(docId),
                    reason: 'Appointment rescheduled',
                    changedAt: new Date()
                }]

                replacement = await appointmentModel.create([replacementData], { session }).then((appointments) => appointments[0])
                await appointmentModel.updateOne(
                    { _id: original._id, docId },
                    {
                        $set: { cancelled: true, status: 'Rescheduled', rescheduledTo: String(replacement._id) },
                        $push: {
                            statusHistory: {
                                status: 'Rescheduled',
                                changedByRole: 'doctor',
                                changedById: String(docId),
                                reason: 'Physiotherapist rescheduled the appointment',
                                changedAt: new Date()
                            }
                        }
                    },
                    { session }
                )
                if (original.slotId) {
                    await slotModel.updateOne(
                        { _id: original.slotId, docId, bookedBy: original.userId },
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

const updateAppointmentStatus = async (req, res) => {
    try {
        const { docId, appointmentId, status, reason = '' } = req.body
        const doctor = await doctorModel.findOne({
            _id: docId,
            $or: [
                { verificationStatus: 'verified', isVerified: true },
                { verificationStatus: 'Approved', isVerified: true }
            ],
            active: { $ne: false }
        }).select('_id')
        if (!doctor) return res.status(403).json({ success: false, message: 'Only approved physiotherapists can manage appointments.' })
        if (!appointmentId || !status) {
            return res.status(400).json({ success: false, message: 'Appointment and status are required.' })
        }

        const appointment = await appointmentModel.findOne({ _id: appointmentId, docId })
        if (!appointment) {
            return res.status(404).json({ success: false, message: 'Appointment not found.' })
        }

        const currentStatus = statusFromLegacyFlags(appointment)
        if (!canTransitionAppointment(currentStatus, status, 'doctor')) {
            return res.status(409).json({
                success: false,
                message: `Cannot change appointment status from ${currentStatus} to ${status}.`
            })
        }

        const update = {
            status,
            $push: {
                statusHistory: {
                    status,
                    changedByRole: 'doctor',
                    changedById: String(docId),
                    reason: String(reason).trim().slice(0, 500),
                    changedAt: new Date()
                }
            }
        }
        if (status === 'Completed') update.isCompleted = true
        if (status === 'Cancelled' || status === 'Rejected' || status === 'Expired' || status === 'No-show') update.cancelled = status !== 'No-show'

        await appointmentModel.findByIdAndUpdate(appointmentId, update)
        await createNotification({
            recipientRole: 'patient',
            recipientId: String(appointment.userId),
            type: `appointment-${status.toLowerCase().replace(/\s+/g,'-')}`,
            title: 'Appointment status updated',
            message: `Your appointment status is now ${status}.`,
            dedupeKey: `appointment-status:${appointmentId}:${status}`
        })
        return res.json({ success: true, message: 'Appointment status updated.', status })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: 'Unable to update appointment status.' })
    }
}

export {
    registerDoctor,
    loginDoctor,
    appointmentsDoctor,
    appointmentCancel,
    doctorList,
    changeAvailablity,
    appointmentComplete,
    doctorDashboard,
    doctorProfile,
    updateDoctorProfile,
    searchProviders,
    rescheduleAppointmentDoctor,
    updateAppointmentStatus
}