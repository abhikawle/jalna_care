import express from 'express'
import authAdmin from '../middleware/authAdmin.js'
import { listAuditLogs } from '../controllers/auditController.js'

const auditRouter = express.Router()

auditRouter.get('/logs', authAdmin, listAuditLogs)

export default auditRouter
