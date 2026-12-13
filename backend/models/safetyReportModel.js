import mongoose from 'mongoose'

const safetyReportSchema = new mongoose.Schema({
    reporterRole: { type: String, enum: ['patient','doctor'], required: true },
    reporterId: { type: String, required: true },
    subjectRole: { type: String, enum: ['patient','doctor','platform'], required: true },
    subjectId: { type: String, default: null },
    appointmentId: { type: String, default: null },
    category: { type: String, enum: ['misconduct','incorrect-details','unsafe-conditions','appointment-dispute','harassment','fraud','other'], required: true },
    description: { type: String, required: true, maxlength: 2000 },
    status: { type: String, enum: ['open','under-review','resolved','dismissed'], default: 'open' },
    resolution: { type: String, default: '' },
    reviewedBy: { type: String, default: null },
    reviewedAt: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now }
})

safetyReportSchema.index({ status: 1, createdAt: -1 })
safetyReportSchema.index({ appointmentId: 1 })

const safetyReportModel = mongoose.models.safetyReport || mongoose.model('safetyReport', safetyReportSchema)
export default safetyReportModel
