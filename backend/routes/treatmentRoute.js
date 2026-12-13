import express from 'express'
import authDoctor from '../middleware/authDoctor.js'
import authUser from '../middleware/authUser.js'
import { createTreatmentRecord, listDoctorTreatmentRecords, listPatientTreatmentRecords, createFollowUpAppointment } from '../controllers/treatmentController.js'

const treatmentRouter = express.Router()

treatmentRouter.post('/doctor/create', authDoctor, createTreatmentRecord)
treatmentRouter.get('/doctor/list', authDoctor, listDoctorTreatmentRecords)
treatmentRouter.post('/doctor/follow-up', authDoctor, createFollowUpAppointment)
treatmentRouter.get('/patient/list', authUser, listPatientTreatmentRecords)

export default treatmentRouter
