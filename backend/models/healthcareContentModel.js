import mongoose from 'mongoose'

const healthcareContentSchema = new mongoose.Schema({
    title: { type: String, required: true, maxlength: 300 },
    category: { type: String, required: true },
    body: { type: String, required: true, maxlength: 50000 },
    authorId: { type: String, required: true },
    reviewStatus: { type: String, enum: ['draft','pending-review','approved','rejected'], default: 'draft' },
    medicalDisclaimer: { type: String, default: 'Educational content only; not a diagnosis or substitute for professional care.' },
    active: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
})

const healthcareContentModel = mongoose.models.healthcareContent || mongoose.model('healthcareContent', healthcareContentSchema)
export default healthcareContentModel
