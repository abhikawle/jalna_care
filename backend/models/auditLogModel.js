import mongoose from 'mongoose'

const auditLogSchema = new mongoose.Schema({
    actorRole: { type: String, enum: ['patient','doctor','admin','system'], required: true },
    actorId: { type: String, required: true },
    action: { type: String, required: true, maxlength: 200 },
    targetType: { type: String, required: true },
    targetId: { type: String, required: true },
    details: { type: Object, default: {} },
    ipAddress: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now, index: true }
})

auditLogSchema.index({ targetType: 1, targetId: 1, createdAt: -1 })

const auditLogModel = mongoose.models.auditLog || mongoose.model('auditLog', auditLogSchema)
export default auditLogModel
