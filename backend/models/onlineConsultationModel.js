import mongoose from 'mongoose'

const onlineConsultationSchema = new mongoose.Schema({
    patientId: { type: String, required: true, index: true },
    professionalId: { type: String, required: true, index: true },
    professionalRole: { type: String, enum: ['doctor','physiotherapist'], required: true },
    type: { type: String, enum: ['scheduled','instant','audio','video','chat'], required: true },
    status: { type: String, enum: ['requested','confirmed','in-progress','completed','cancelled','expired','rejected'], default: 'requested' },
    scheduledAt: { type: Date, default: null },
    followUpFor: { type: String, default: null },
    documentIds: [{ type: String }],
    createdAt: { type: Date, default: Date.now }
})

const onlineConsultationModel = mongoose.models.onlineConsultation || mongoose.model('onlineConsultation', onlineConsultationSchema)
export default onlineConsultationModel
