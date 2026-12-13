import mongoose from 'mongoose'

const hospitalFacilitySchema = new mongoose.Schema({
    name: { type: String, required: true },
    type: { type: String, enum: ['hospital','surgery-center','rehabilitation-center'], required: true },
    specialties: { type: [String], default: [] },
    address: { type: Object, default: {} },
    verificationStatus: { type: String, enum: ['pending','approved','rejected','suspended'], default: 'pending' },
    active: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
})

const hospitalFacilityModel = mongoose.models.hospitalFacility || mongoose.model('hospitalFacility', hospitalFacilitySchema)
export default hospitalFacilityModel
