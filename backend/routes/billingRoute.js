import express from 'express'
import authUser from '../middleware/authUser.js'
import authAdmin from '../middleware/authAdmin.js'
import { createInvoice, listPatientInvoices, reconcileInvoice } from '../controllers/billingController.js'

const billingRouter = express.Router()
billingRouter.use((req, res, next) => {
    if (process.env.ENABLE_PAYMENTS !== 'true') {
        return res.status(503).json({ success: false, message: 'Payment features are not enabled.' })
    }
    next()
})
billingRouter.post('/invoice/create', authAdmin, createInvoice)
billingRouter.get('/invoice/mine', authUser, listPatientInvoices)
billingRouter.post('/invoice/reconcile', authAdmin, reconcileInvoice)

export default billingRouter
