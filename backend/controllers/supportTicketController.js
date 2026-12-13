import crypto from 'crypto'
import supportTicketModel from '../models/supportTicketModel.js'
import appointmentModel from '../models/appointmentModel.js'
import { canTransitionSupportTicket } from '../utils/supportLifecycle.js'

const createSupportTicket = async (req, res) => {
    const { category, subject, description, appointmentId = null } = req.body
    if (!['appointment','professional','payment','technical','safety','general'].includes(category) ||
        !subject?.trim() || !description?.trim()) {
        return res.status(400).json({ success: false, message: 'Valid category, subject and description are required.' })
    }
    if (appointmentId) {
        const ownsAppointment = await appointmentModel.exists({ _id: appointmentId, userId: req.body.userId })
        if (!ownsAppointment) return res.status(403).json({ success: false, message: 'You cannot create a ticket for this appointment.' })
    }
    const ticketNumber = `SC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
    const ticket = await supportTicketModel.create({
        ticketNumber,
        userId: String(req.body.userId),
        category,
        subject: subject.trim().slice(0, 200),
        description: description.trim().slice(0, 3000),
        appointmentId,
        history: [{ status: 'Open', message: 'Ticket submitted', actorRole: 'patient', actorId: String(req.body.userId) }]
    })
    return res.status(201).json({ success: true, ticket })
}

const listSupportTickets = async (req, res) => {
    const tickets = await supportTicketModel.find({ userId: String(req.body.userId) }).sort({ createdAt: -1 })
    return res.json({ success: true, tickets })
}

const getSupportTicket = async (req, res) => {
    const ticket = await supportTicketModel.findOne({ _id: req.params.ticketId, userId: String(req.body.userId) })
    if (!ticket) return res.status(404).json({ success: false, message: 'Support ticket not found.' })
    if (!canTransitionSupportTicket(ticket.status, status)) {
        return res.status(409).json({ success: false, message: `Cannot change support ticket from ${ticket.status} to ${status}.` })
    }
    return res.json({ success: true, ticket })
}

const listAllSupportTickets = async (_req, res) => {
    const tickets = await supportTicketModel.find({}).sort({ createdAt: -1 }).limit(500)
    return res.json({ success: true, tickets })
}

const updateSupportTicket = async (req, res) => {
    const { ticketId, status, response = '' } = req.body
    if (!ticketId || !['Open','Under Review','In Progress','Resolved','Closed'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Valid ticket and status are required.' })
    }
    const ticket = await supportTicketModel.findById(ticketId)
    if (!ticket) return res.status(404).json({ success: false, message: 'Support ticket not found.' })
    ticket.status = status
    ticket.updatedAt = new Date()
    ticket.history.push({ status, message: String(response).trim().slice(0, 3000), actorRole: 'admin', actorId: String(req.body.adminId || 'admin') })
    if (response.trim()) ticket.adminResponses.push({ message: response.trim().slice(0, 3000), adminId: String(req.body.adminId || 'admin') })
    await ticket.save()
    return res.json({ success: true, ticket })
}

export { createSupportTicket, listSupportTickets, getSupportTicket, listAllSupportTickets, updateSupportTicket }
