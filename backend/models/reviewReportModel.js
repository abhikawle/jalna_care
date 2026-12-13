import mongoose from 'mongoose'

const reviewReportSchema = new mongoose.Schema({
    reviewerId: { type: String, required: true },
    docId: { type: String, required: true },
    appointmentId: { type: String, default: null },
    reason: { type: String, enum: ['inappropriate','false-information','medical-sensitive','harassment','spam','other'], required: true },
    description: { type: String, default: '', maxlength: 1000 },
    status: { type: String, enum: ['open','under-review','resolved','dismissed'], default: 'open' },
    createdAt: { type: Date, default: Date.now }
})

reviewReportSchema.index({ status: 1, createdAt: -1 })

const reviewReportModel = mongoose.models.reviewReport || mongoose.model('reviewReport', reviewReportSchema)
export default reviewReportModel
