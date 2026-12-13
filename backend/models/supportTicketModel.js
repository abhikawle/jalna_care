import mongoose from 'mongoose'

const supportTicketSchema = new mongoose.Schema({
    ticketNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    category: { type: String, enum: ['appointment','professional','payment','technical','safety','general'], required: true },
    subject: { type: String, required: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 3000 },
    appointmentId: { type: String, default: null },
    status: { type: String, enum: ['Open','Under Review','In Progress','Resolved','Closed'], default: 'Open' },
    history: [{
        status: { type: String, required: true },
        message: { type: String, default: '' },
        actorRole: { type: String, enum: ['patient','admin','system'], required: true },
        actorId: { type: String, default: null },
        at: { type: Date, default: Date.now }
    }],
    adminResponses: [{
        message: { type: String, required: true, maxlength: 3000 },
        adminId: { type: String, required: true },
        at: { type: Date, default: Date.now }
    }],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
})

supportTicketSchema.index({ userId: 1, createdAt: -1 })

const supportTicketModel = mongoose.models.supportTicket || mongoose.model('supportTicket', supportTicketSchema)
export default supportTicketModel
