import express from 'express'
import authUser from '../middleware/authUser.js'
import authDoctor from '../middleware/authDoctor.js'
import authAdmin from '../middleware/authAdmin.js'
import { submitSafetyReport, getSafetyReports, reviewSafetyReport } from '../controllers/safetyController.js'

const safetyRouter = express.Router()

safetyRouter.post('/patient', authUser, (req, res, next) => {
    req.body.reporterRole = 'patient'
    req.body.reporterId = req.body.userId
    next()
}, submitSafetyReport)
safetyRouter.post('/doctor', authDoctor, (req, res, next) => {
    req.body.reporterRole = 'doctor'
    req.body.reporterId = req.body.docId
    next()
}, submitSafetyReport)
safetyRouter.get('/admin', authAdmin, getSafetyReports)
safetyRouter.post('/admin/review', authAdmin, reviewSafetyReport)

export default safetyRouter
