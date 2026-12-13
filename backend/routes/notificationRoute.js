import express from 'express'
import authUser from '../middleware/authUser.js'
import authDoctor from '../middleware/authDoctor.js'
import authAdmin from '../middleware/authAdmin.js'
import { getNotifications, markNotificationRead } from '../controllers/notificationController.js'

const notificationRouter = express.Router()

notificationRouter.get('/patient', authUser, (req, res, next) => {
    req.body.notificationRole = 'patient'
    req.body.notificationRecipientId = req.body.userId
    next()
}, getNotifications)
notificationRouter.post('/patient/read', authUser, (req, res, next) => {
    req.body.notificationRole = 'patient'
    req.body.notificationRecipientId = req.body.userId
    next()
}, markNotificationRead)

notificationRouter.get('/doctor', authDoctor, (req, res, next) => {
    req.body.notificationRole = 'doctor'
    req.body.notificationRecipientId = req.body.docId
    next()
}, getNotifications)
notificationRouter.post('/doctor/read', authDoctor, (req, res, next) => {
    req.body.notificationRole = 'doctor'
    req.body.notificationRecipientId = req.body.docId
    next()
}, markNotificationRead)

notificationRouter.get('/admin', authAdmin, (req, res, next) => {
    req.body.notificationRole = 'admin'
    req.body.notificationRecipientId = req.body.adminId
    next()
}, getNotifications)
notificationRouter.post('/admin/read', authAdmin, (req, res, next) => {
    req.body.notificationRole = 'admin'
    req.body.notificationRecipientId = req.body.adminId
    next()
}, markNotificationRead)

export default notificationRouter
