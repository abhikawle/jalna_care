import mongoose from 'mongoose'

const laboratorySchema = new mongoose.Schema({
    name: { type: String, required: true },
    verificationStatus: { type: String, enum: ['pending','approved','rejected','suspended'], default: 'pending' },
    active: { type: Boolean, default: false },
    address: { type: Object, default: {} },
    tests: [{ name: { type: String, default: '' }, price: { type: Number, default: 0 } }],
    homeCollectionAvailable: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
})

const laboratoryModel = mongoose.models.laboratory || mongoose.model('laboratory', laboratorySchema)
export default laboratoryModel
