import mongoose from 'mongoose'

const healthcareProfessionalSchema = new mongoose.Schema({
    name: { type: String, required: true },
    roleType: { type: String, enum: ['doctor','clinic','hospital'], required: true },
    specialities: { type: [String], default: [] },
    address: { type: Object, default: {} },
    location: { type: { type: String, enum: ['Point'] }, coordinates: { type: [Number], default: undefined } },
    verificationStatus: { type: String, enum: ['pending','approved','rejected','suspended'], default: 'pending' },
    active: { type: Boolean, default: false },
    consultationFee: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
})

healthcareProfessionalSchema.index({ location: '2dsphere' })

const healthcareProfessionalModel = mongoose.models.healthcareProfessional || mongoose.model('healthcareProfessional', healthcareProfessionalSchema)
export default healthcareProfessionalModel
