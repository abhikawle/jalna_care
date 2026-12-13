import mongoose from 'mongoose'

const pharmacySchema = new mongoose.Schema({
    name: { type: String, required: true },
    verificationStatus: { type: String, enum: ['pending','approved','rejected','suspended'], default: 'pending' },
    active: { type: Boolean, default: false },
    licenseRequiredForActivation: { type: Boolean, default: true },
    address: { type: Object, default: {} },
    createdAt: { type: Date, default: Date.now }
})

const pharmacyModel = mongoose.models.pharmacy || mongoose.model('pharmacy', pharmacySchema)
export default pharmacyModel
