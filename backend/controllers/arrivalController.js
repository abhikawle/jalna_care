import crypto from 'crypto'
import appointmentModel from '../models/appointmentModel.js'
import { generateArrivalOtp, hashArrivalOtp } from '../utils/arrivalOtp.js'
import { createNotification } from '../utils/notifications.js'

const generateAppointmentArrivalOtp = async (req, res) => {
    try {
        const { docId, appointmentId } = req.body
        const appointment = await appointmentModel.findOne({ _id: appointmentId, docId, cancelled: false })
        if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' })
        if (!['Confirmed','On the Way','Arrived'].includes(appointment.status || 'Confirmed')) {
            return res.status(409).json({ success: false, message: 'Arrival verification is not available for this appointment status.' })
        }
        const otp = generateArrivalOtp()
        await appointmentModel.findByIdAndUpdate(appointmentId, {
            arrivalOtpHash: hashArrivalOtp(String(appointmentId), otp),
            arrivalOtpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
            arrivalOtpAttempts: 0,
            arrivalOtpUsedAt: null
        })
        await createNotification({
            recipientRole: 'patient',
            recipientId: String(appointment.userId),
            type: 'arrival-verification',
            title: 'Arrival verification required',
            message: 'The physiotherapist has started arrival verification for this appointment.',
            dedupeKey: `arrival-verification:${appointmentId}:${appointment.arrivalOtpExpiresAt || Date.now()}`
        })
        return res.json({ success: true, expiresInSeconds: 600, otp })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Unable to generate arrival verification.' })
    }
}

const verifyAppointmentArrivalOtp = async (req, res) => {
    try {
        const { userId, appointmentId, otp } = req.body
        if (!/^\d{6}$/.test(String(otp || ''))) {
            return res.status(400).json({ success: false, message: 'Enter a valid 6-digit arrival code.' })
        }
        const appointment = await appointmentModel.findOne({ _id: appointmentId, userId, cancelled: false })
        if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' })
        if (!appointment.arrivalOtpHash || !appointment.arrivalOtpExpiresAt || appointment.arrivalOtpUsedAt) {
            return res.status(400).json({ success: false, message: 'No active arrival verification code.' })
        }
        if (appointment.arrivalOtpExpiresAt.getTime() <= Date.now()) {
            return res.status(400).json({ success: false, message: 'Arrival verification code expired.' })
        }
        if ((appointment.arrivalOtpAttempts || 0) >= 5) {
            return res.status(429).json({ success: false, message: 'Too many arrival verification attempts.' })
        }
        if (hashArrivalOtp(String(appointmentId), String(otp)) !== appointment.arrivalOtpHash) {
            await appointmentModel.findByIdAndUpdate(appointmentId, { $inc: { arrivalOtpAttempts: 1 } })
            return res.status(400).json({ success: false, message: 'Invalid arrival verification code.' })
        }
        await appointmentModel.findByIdAndUpdate(appointmentId, {
            status: 'Arrived',
            arrivalOtpUsedAt: new Date(),
            arrivalOtpAttempts: 0,
            $push: {
                statusHistory: {
                    status: 'Arrived',
                    changedByRole: 'patient',
                    changedById: String(userId),
                    reason: 'Arrival verification code confirmed',
                    changedAt: new Date()
                }
            }
        })
        return res.json({ success: true, message: 'Arrival verification completed.' })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Unable to verify arrival code.' })
    }
}

const acknowledgePatientCompletion = async (req, res) => {
    const { userId, appointmentId } = req.body
    const appointment = await appointmentModel.findOne({ _id: appointmentId, userId, cancelled: false })
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' })
    if (appointment.status !== 'Completed' && !appointment.isCompleted) {
        return res.status(409).json({ success: false, message: 'Treatment is not completed yet.' })
    }
    await appointmentModel.findByIdAndUpdate(appointmentId, { patientCompletionAcknowledgedAt: new Date() })
    return res.json({ success: true, message: 'Treatment completion acknowledged.' })
}

const setPatientLocationConsent = async (req, res) => {
    const { userId, appointmentId, consent } = req.body
    if (typeof consent !== 'boolean') return res.status(400).json({ success: false, message: 'Consent must be true or false.' })
    const appointment = await appointmentModel.findOne({ _id: appointmentId, userId, cancelled: false })
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' })
    await appointmentModel.findByIdAndUpdate(appointmentId, {
        patientLocationShared: consent,
        patientLocationConsentAt: consent ? new Date() : null
    })
    return res.json({ success: true, patientLocationShared: consent })
}

const getAuthorizedHomeVisitAddress = async (req, res) => {
    const { docId, appointmentId } = req.body
    const appointment = await appointmentModel.findOne({
        _id: appointmentId,
        docId,
        cancelled: false,
        status: { $in: ['Confirmed','On the Way','Arrived','In Progress'] }
    }).select('patientAddress familyMember healthConcern landmark visitInstructions treatmentType treatmentDurationMinutes')
    if (!appointment) return res.status(404).json({ success: false, message: 'Confirmed home visit address not found.' })
    return res.json({ success: true, homeVisit: appointment })
}

export {
    generateAppointmentArrivalOtp,
    verifyAppointmentArrivalOtp,
    acknowledgePatientCompletion,
    setPatientLocationConsent,
    getAuthorizedHomeVisitAddress
}
