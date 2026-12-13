import mongoose from 'mongoose'

const digitalPrescriptionSchema = new mongoose.Schema({
    consultationId: { type: String, required: true, index: true },
    patientId: { type: String, required: true },
    professionalId: { type: String, required: true },
    authorizationVerified: { type: Boolean, default: false },
    scopeApproved: { type: Boolean, default: false },
    medicines: [{ name: { type: String, default: '' }, dosage: { type: String, default: '' }, duration: { type: String, default: '' } }],
    advice: { type: String, default: '', maxlength: 5000 },
    status: { type: String, enum: ['draft','issued','revoked'], default: 'draft' },
    issuedAt: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now }
})

const digitalPrescriptionModel = mongoose.models.digitalPrescription || mongoose.model('digitalPrescription', digitalPrescriptionSchema)
export default digitalPrescriptionModel
