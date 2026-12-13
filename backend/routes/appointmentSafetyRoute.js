import express from 'express'
import authUser from '../middleware/authUser.js'
import authDoctor from '../middleware/authDoctor.js'
import {
    generateAppointmentArrivalOtp,
    verifyAppointmentArrivalOtp,
    acknowledgePatientCompletion,
    setPatientLocationConsent,
    getAuthorizedHomeVisitAddress
} from '../controllers/arrivalController.js'

const appointmentSafetyRouter = express.Router()

appointmentSafetyRouter.post('/doctor/generate-arrival-otp', authDoctor, generateAppointmentArrivalOtp)
appointmentSafetyRouter.post('/doctor/address', authDoctor, getAuthorizedHomeVisitAddress)
appointmentSafetyRouter.post('/patient/verify-arrival-otp', authUser, verifyAppointmentArrivalOtp)
appointmentSafetyRouter.post('/patient/acknowledge-completion', authUser, acknowledgePatientCompletion)
appointmentSafetyRouter.post('/patient/location-consent', authUser, setPatientLocationConsent)

export default appointmentSafetyRouter
