import mongoose from 'mongoose'

const recurringAppointmentSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    doctorId: { type: String, required: true, index: true },
    familyMemberId: { type: String, default: null },
    startDate: { type: String, required: true },
    startTime: { type: String, required: true },
    consultationType: { type: String, enum: ['in-clinic','video','home-visit','same-day'], default: 'in-clinic' },
    frequency: { type: String, enum: ['weekly','biweekly','monthly'], required: true },
    occurrences: { type: Number, min: 1, max: 52, required: true },
    status: { type: String, enum: ['scheduled','paused','cancelled','completed'], default: 'scheduled' },
    appointmentIds: [{ type: String }],
    createdAt: { type: Date, default: Date.now }
})

recurringAppointmentSchema.index({ userId: 1, status: 1 })

const recurringAppointmentModel = mongoose.models.recurringAppointment || mongoose.model('recurringAppointment', recurringAppointmentSchema)
export default recurringAppointmentModel
