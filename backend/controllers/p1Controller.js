import recurringAppointmentModel from '../models/recurringAppointmentModel.js'
import physiotherapyPackageModel from '../models/physiotherapyPackageModel.js'
import packagePurchaseModel from '../models/packagePurchaseModel.js'
import appointmentModel from '../models/appointmentModel.js'
import conversationMessageModel from '../models/conversationMessageModel.js'
import auditLogModel from '../models/auditLogModel.js'

const createRecurringAppointment = async (req, res) => {
    const { userId, doctorId, familyMemberId = null, startDate, startTime, consultationType = 'in-clinic', frequency, occurrences } = req.body
    if (!doctorId || !startDate || !startTime || !['weekly','biweekly','monthly'].includes(frequency)) {
        return res.status(400).json({ success: false, message: 'Doctor, date, time and valid recurrence frequency are required.' })
    }
    const count = Number(occurrences)
    if (!Number.isInteger(count) || count < 1 || count > 52) {
        return res.status(400).json({ success: false, message: 'Occurrences must be between 1 and 52.' })
    }
    const recurring = await recurringAppointmentModel.create({
        userId: String(userId),
        doctorId: String(doctorId),
        familyMemberId,
        startDate,
        startTime,
        consultationType,
        frequency,
        occurrences: count
    })
    await auditLogModel.create({
        actorRole: 'patient',
        actorId: String(userId),
        action: 'recurring-series-created',
        targetType: 'recurringAppointment',
        targetId: String(recurring._id)
    })
    return res.status(201).json({ success: true, recurring })
}

const listRecurringAppointments = async (req, res) => {
    const recurring = await recurringAppointmentModel.find({ userId: String(req.body.userId) }).sort({ createdAt: -1 })
    return res.json({ success: true, recurring })
}

const createPhysiotherapyPackage = async (req, res) => {
    const { docId, name, description = '', sessionCount, validityDays, price } = req.body
    if (!name?.trim() || !Number.isInteger(Number(sessionCount)) || !Number.isInteger(Number(validityDays)) || !Number.isFinite(Number(price))) {
        return res.status(400).json({ success: false, message: 'Valid package details are required.' })
    }
    const pack = await physiotherapyPackageModel.create({
        doctorId: String(docId),
        name: name.trim().slice(0, 200),
        description: String(description).trim().slice(0, 3000),
        sessionCount: Number(sessionCount),
        validityDays: Number(validityDays),
        price: Number(price)
    })
    return res.status(201).json({ success: true, package: pack })
}

const listPhysiotherapyPackages = async (req, res) => {
    const filter = { active: true }
    if (req.query?.doctorId) filter.doctorId = String(req.query.doctorId)
    const packages = await physiotherapyPackageModel.find(filter).sort({ createdAt: -1 })
    return res.json({ success: true, packages })
}

const purchasePhysiotherapyPackage = async (req, res) => {
    const { userId, packageId } = req.body
    const pack = await physiotherapyPackageModel.findOne({ _id: packageId, active: true })
    if (!pack) return res.status(404).json({ success: false, message: 'Package not found or inactive.' })
    const purchase = await packagePurchaseModel.create({
        userId: String(userId),
        doctorId: String(pack.doctorId),
        packageId: String(pack._id),
        expiresAt: new Date(Date.now() + pack.validityDays * 24 * 60 * 60 * 1000),
        sessionsTotal: pack.sessionCount
    })
    return res.status(201).json({ success: true, purchase })
}

const listPackagePurchases = async (req, res) => {
    const purchases = await packagePurchaseModel.find({ userId: String(req.body.userId) }).sort({ purchasedAt: -1 })
    return res.json({ success: true, purchases })
}

const sendAppointmentMessage = async (req, res) => {
    const { appointmentId, message } = req.body
    if (!appointmentId || !message?.trim()) return res.status(400).json({ success: false, message: 'Appointment and message are required.' })
    const role = req.body.role
    let appointment
    if (role === 'doctor') {
        appointment = await appointmentModel.findOne({ _id: appointmentId, docId: req.body.docId })
    } else if (role === 'patient') {
        appointment = await appointmentModel.findOne({ _id: appointmentId, userId: req.body.userId })
    }
    if (!appointment) return res.status(404).json({ success: false, message: 'Authorized appointment conversation not found.' })
    const senderRole = role
    const recipientRole = role === 'doctor' ? 'patient' : 'doctor'
    const senderId = role === 'doctor' ? String(req.body.docId) : String(req.body.userId)
    const recipientId = role === 'doctor' ? String(appointment.userId) : String(appointment.docId)
    const sent = await conversationMessageModel.create({
        appointmentId,
        senderRole,
        senderId,
        recipientRole,
        recipientId,
        message: message.trim().slice(0, 3000)
    })
    return res.status(201).json({ success: true, message: sent })
}

const listAppointmentMessages = async (req, res) => {
    const { appointmentId } = req.body
    const role = req.body.role
    let appointment
    if (role === 'doctor') appointment = await appointmentModel.findOne({ _id: appointmentId, docId: req.body.docId })
    if (role === 'patient') appointment = await appointmentModel.findOne({ _id: appointmentId, userId: req.body.userId })
    if (!appointment) return res.status(404).json({ success: false, message: 'Authorized appointment conversation not found.' })
    const messages = await conversationMessageModel.find({ appointmentId: String(appointmentId) }).sort({ createdAt: 1 }).limit(500)
    if (role === 'patient') await conversationMessageModel.updateMany({ appointmentId, recipientRole: 'patient', recipientId: req.body.userId, readAt: null }, { readAt: new Date() })
    if (role === 'doctor') await conversationMessageModel.updateMany({ appointmentId, recipientRole: 'doctor', recipientId: req.body.docId, readAt: null }, { readAt: new Date() })
    return res.json({ success: true, messages })
}

const getPatientEarnings = async (req, res) => {
    const filter = { docId: String(req.body.docId), cancelled: false }
    const appointments = await appointmentModel.find(filter).select('amount payment physiotherapistEarnings platformCommission isCompleted slotDate')
    const gross = appointments.reduce((sum, item) => sum + Number(item.amount || 0), 0)
    const paid = appointments.filter((item) => item.payment).reduce((sum, item) => sum + Number(item.amount || 0), 0)
    const earnings = appointments.filter((item) => item.payment).reduce((sum, item) => sum + Number(item.physiotherapistEarnings || 0), 0)
    return res.json({
        success: true,
        earnings: {
            gross,
            paid,
            earnings,
            appointmentCount: appointments.length,
            paidAppointmentCount: appointments.filter((item) => item.payment).length
        }
    })
}

export {
    createRecurringAppointment,
    listRecurringAppointments,
    createPhysiotherapyPackage,
    listPhysiotherapyPackages,
    purchasePhysiotherapyPackage,
    listPackagePurchases,
    sendAppointmentMessage,
    listAppointmentMessages,
    getPatientEarnings
}
