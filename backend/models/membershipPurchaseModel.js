import mongoose from 'mongoose'

const membershipPurchaseSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    membershipId: { type: String, required: true, index: true },
    purchasedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    status: { type: String, enum: ['active','expired','cancelled','refunded'], default: 'active' }
})

const membershipPurchaseModel = mongoose.models.membershipPurchase || mongoose.model('membershipPurchase', membershipPurchaseSchema)
export default membershipPurchaseModel
