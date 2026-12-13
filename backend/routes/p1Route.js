import express from 'express'
import authUser from '../middleware/authUser.js'
import authDoctor from '../middleware/authDoctor.js'
import {
    createRecurringAppointment,
    listRecurringAppointments,
    createPhysiotherapyPackage,
    listPhysiotherapyPackages,
    purchasePhysiotherapyPackage,
    listPackagePurchases,
    sendAppointmentMessage,
    listAppointmentMessages,
    getPatientEarnings
} from '../controllers/p1Controller.js'

const p1Router = express.Router()

p1Router.post('/recurring/create', authUser, createRecurringAppointment)
p1Router.get('/recurring/mine', authUser, listRecurringAppointments)
p1Router.post('/packages/create', authDoctor, createPhysiotherapyPackage)
p1Router.get('/packages', listPhysiotherapyPackages)
p1Router.post('/packages/purchase', authUser, purchasePhysiotherapyPackage)
p1Router.get('/packages/mine', authUser, listPackagePurchases)
p1Router.post('/messages/send-patient', authUser, (req, _res, next) => { req.body.role = 'patient'; next() }, sendAppointmentMessage)
p1Router.post('/messages/send-doctor', authDoctor, (req, _res, next) => { req.body.role = 'doctor'; next() }, sendAppointmentMessage)
p1Router.get('/messages/patient/:appointmentId', authUser, (req, res, next) => { req.body.role = 'patient'; req.body.appointmentId = req.params.appointmentId; next() }, listAppointmentMessages)
p1Router.get('/messages/doctor/:appointmentId', authDoctor, (req, res, next) => { req.body.role = 'doctor'; req.body.appointmentId = req.params.appointmentId; next() }, listAppointmentMessages)
p1Router.get('/earnings', authDoctor, getPatientEarnings)

export default p1Router
