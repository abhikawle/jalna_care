import crypto from 'crypto'
import billingRecordModel from '../models/billingRecordModel.js'

const createInvoice = async (req, res) => {
    const { userId, appointmentId = null, providerId = null, grossAmount, discount = 0, taxes = 0 } = req.body
    const gross = Number(grossAmount)
    const discountAmount = Number(discount)
    const taxAmount = Number(taxes)
    if (!Number.isFinite(gross) || gross < 0 || !Number.isFinite(discountAmount) || !Number.isFinite(taxAmount)) {
        return res.status(400).json({ success: false, message: 'Invalid billing amounts.' })
    }
    const total = gross - discountAmount + taxAmount
    if (total < 0) return res.status(400).json({ success: false, message: 'Billing total cannot be negative.' })
    const invoiceNumber = `INV-${crypto.randomBytes(6).toString('hex').toUpperCase()}`
    const invoice = await billingRecordModel.create({
        userId: String(userId),
        appointmentId,
        providerId,
        invoiceNumber,
        grossAmount: gross,
        discount: discountAmount,
        taxes: taxAmount,
        totalAmount: total
    })
    return res.status(201).json({ success: true, invoice })
}

const listPatientInvoices = async (req, res) => {
    const invoices = await billingRecordModel.find({ userId: String(req.body.userId) }).sort({ createdAt: -1 })
    return res.json({ success: true, invoices })
}

const reconcileInvoice = async (req, res) => {
    const { invoiceId, status, reconciliationStatus } = req.body
    if (!invoiceId || !['pending','paid','failed','refunded','cancelled'].includes(status) ||
        !['not-submitted','pending','matched','exception','refunded'].includes(reconciliationStatus)) {
        return res.status(400).json({ success: false, message: 'Valid invoice and reconciliation status are required.' })
    }
    const invoice = await billingRecordModel.findByIdAndUpdate(
        invoiceId,
        { status, reconciliationStatus, updatedAt: new Date() },
        { new: true }
    )
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found.' })
    return res.json({ success: true, invoice })
}

export { createInvoice, listPatientInvoices, reconcileInvoice }
