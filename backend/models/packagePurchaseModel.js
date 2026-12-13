import mongoose from 'mongoose'

const packagePurchaseSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    doctorId: { type: String, required: true, index: true },
    packageId: { type: String, required: true, index: true },
    purchasedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    sessionsTotal: { type: Number, required: true },
    sessionsUsed: { type: Number, default: 0 },
    status: { type: String, enum: ['active','expired','cancelled','completed'], default: 'active' },
    appointmentIds: [{ type: String }]
})

const packagePurchaseModel = mongoose.models.packagePurchase || mongoose.model('packagePurchase', packagePurchaseSchema)
export default packagePurchaseModel
