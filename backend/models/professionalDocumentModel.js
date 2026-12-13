import mongoose from 'mongoose'

const professionalDocumentSchema = new mongoose.Schema({
    docId: { type: String, required: true, index: true },
    documentType: { type: String, enum: ['degree','diploma','registration','other'], required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    publicId: { type: String, required: true },
    format: { type: String, default: '' },
    status: { type: String, enum: ['uploaded','under-review','approved','rejected','deleted'], default: 'uploaded' },
    uploadedAt: { type: Date, default: Date.now },
    deletedAt: { type: Date, default: null },
    accessLog: [{
        actorRole: { type: String, enum: ['admin','doctor','system'], required: true },
        actorId: { type: String, required: true },
        action: { type: String, enum: ['upload','view','download','replace','delete'], required: true },
        at: { type: Date, default: Date.now }
    }]
})

professionalDocumentSchema.index({ docId: 1, status: 1 })

const professionalDocumentModel = mongoose.models.professionalDocument || mongoose.model('professionalDocument', professionalDocumentSchema)
export default professionalDocumentModel
