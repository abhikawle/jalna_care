import express from 'express'
import authUser from '../middleware/authUser.js'
import authAdmin from '../middleware/authAdmin.js'
import { createSupportTicket, listSupportTickets, getSupportTicket, listAllSupportTickets, updateSupportTicket } from '../controllers/supportTicketController.js'

const supportTicketRouter = express.Router()

supportTicketRouter.post('/create', authUser, createSupportTicket)
supportTicketRouter.get('/mine', authUser, listSupportTickets)
supportTicketRouter.get('/admin/all', authAdmin, listAllSupportTickets)
supportTicketRouter.post('/admin/update', authAdmin, updateSupportTicket)
supportTicketRouter.get('/:ticketId', authUser, getSupportTicket)

export default supportTicketRouter
