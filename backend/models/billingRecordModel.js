import mongoose from 'mongoose'

const billingRecordSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    appointmentId: { type: String, default: null },
    providerId: { type: String, default: null },
    invoiceNumber: { type: String, required: true, unique: true },
    grossAmount: { type: Number, min: 0, required: true },
    discount: { type: Number, min: 0, default: 0 },
    taxes: { type: Number, min: 0, default: 0 },
    totalAmount: { type: Number, min: 0, required: true },
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: ['pending','paid','failed','refunded','cancelled'], default: 'pending' },
    reconciliationStatus: { type: String, enum: ['not-submitted','pending','matched','exception','refunded'], default: 'not-submitted' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
})

const billingRecordModel = mongoose.models.billingRecord || mongoose.model('billingRecord', billingRecordSchema)
export default billingRecordModel
