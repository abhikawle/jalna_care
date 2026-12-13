import mongoose from 'mongoose'

const healthcareMembershipSchema = new mongoose.Schema({
    name: { type: String, required: true },
    type: { type: String, enum: ['physiotherapy','family','senior','general'], required: true },
    benefits: [{ type: String }],
    price: { type: Number, min: 0, required: true },
    durationDays: { type: Number, min: 1, required: true },
    active: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
})

const healthcareMembershipModel = mongoose.models.healthcareMembership || mongoose.model('healthcareMembership', healthcareMembershipSchema)
export default healthcareMembershipModel
