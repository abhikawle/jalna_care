import mongoose from 'mongoose'

const physiotherapyPackageSchema = new mongoose.Schema({
    doctorId: { type: String, required: true, index: true },
    name: { type: String, required: true, maxlength: 200 },
    description: { type: String, default: '', maxlength: 3000 },
    sessionCount: { type: Number, min: 1, max: 365, required: true },
    validityDays: { type: Number, min: 1, max: 730, required: true },
    price: { type: Number, min: 0, required: true },
    active: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
})

const physiotherapyPackageModel = mongoose.models.physiotherapyPackage || mongoose.model('physiotherapyPackage', physiotherapyPackageSchema)
export default physiotherapyPackageModel
