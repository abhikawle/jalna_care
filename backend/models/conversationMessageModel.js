import mongoose from 'mongoose'

const conversationMessageSchema = new mongoose.Schema({
    appointmentId: { type: String, required: true, index: true },
    senderRole: { type: String, enum: ['patient','doctor'], required: true },
    senderId: { type: String, required: true },
    recipientRole: { type: String, enum: ['patient','doctor'], required: true },
    recipientId: { type: String, required: true },
    message: { type: String, required: true, maxlength: 3000 },
    readAt: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now }
})

conversationMessageSchema.index({ appointmentId: 1, createdAt: 1 })

const conversationMessageModel = mongoose.models.conversationMessage || mongoose.model('conversationMessage', conversationMessageSchema)
export default conversationMessageModel
