import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema({
    recipientRole: { type: String, enum: ['patient','doctor','admin'], required: true, index: true },
    recipientId: { type: String, required: true, index: true },
    type: { type: String, required: true },
    title: { type: String, required: true, maxlength: 160 },
    message: { type: String, required: true, maxlength: 500 },
    read: { type: Boolean, default: false, index: true },
    dedupeKey: { type: String, default: null, unique: true, sparse: true },
    deliveryStatus: { type: String, enum: ['pending','sent','failed','disabled'], default: 'sent' },
    createdAt: { type: Date, default: Date.now, index: true }
})

notificationSchema.index({ recipientRole: 1, recipientId: 1, createdAt: -1 })

const notificationModel = mongoose.models.notification || mongoose.model('notification', notificationSchema)
export default notificationModel
