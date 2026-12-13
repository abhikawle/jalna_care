import mongoose from 'mongoose'

const clinicAppointmentSchema = new mongoose.Schema({
    patientId: { type: String, required: true, index: true },
    professionalId: { type: String, required: true, index: true },
    facilityId: { type: String, default: null },
    scheduledAt: { type: Date, required: true },
    status: { type: String, enum: ['requested','confirmed','completed','cancelled','rejected','no-show','expired'], default: 'requested' },
    consultationFee: { type: Number, min: 0, default: 0 },
    createdAt: { type: Date, default: Date.now }
})

const clinicAppointmentModel = mongoose.models.clinicAppointment || mongoose.model('clinicAppointment', clinicAppointmentSchema)
export default clinicAppointmentModel
