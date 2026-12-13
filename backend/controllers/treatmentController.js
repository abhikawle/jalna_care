import treatmentRecordModel from '../models/treatmentRecordModel.js'
import appointmentModel from '../models/appointmentModel.js'
import auditLogModel from '../models/auditLogModel.js'

const createTreatmentRecord = async (req, res) => {
    const { docId, appointmentId, recordType, title, content, exercisePlan = [], consentGranted = false, consentVersion = '' } = req.body
    if (!appointmentId || !recordType || !title?.trim() || !content?.trim()) {
        return res.status(400).json({ success: false, message: 'Appointment, type, title and content are required.' })
    }
    if (!['assessment','plan','progress','exercise','note','report'].includes(recordType)) {
        return res.status(400).json({ success: false, message: 'Invalid treatment record type.' })
    }
    const appointment = await appointmentModel.findOne({ _id: appointmentId, docId })
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' })
    const record = await treatmentRecordModel.create({
        appointmentId,
        patientId: String(appointment.userId),
        doctorId: String(docId),
        recordType,
        title: title.trim().slice(0, 200),
        content: content.trim().slice(0, 10000),
        exercisePlan: Array.isArray(exercisePlan) ? exercisePlan.slice(0, 100) : [],
        consentGranted: consentGranted === true,
        consentVersion: String(consentVersion).slice(0, 50),
        consentTimestamp: consentGranted === true ? new Date() : null
    })
    await auditLogModel.create({
        actorRole: 'doctor',
        actorId: String(docId),
        action: 'treatment-record-created',
        targetType: 'appointment',
        targetId: String(appointmentId),
        details: { recordType }
    })
    return res.status(201).json({ success: true, record })
}

const listDoctorTreatmentRecords = async (req, res) => {
    const { docId, appointmentId, patientId } = req.body
    const filter = { doctorId: String(docId) }
    if (appointmentId) filter.appointmentId = String(appointmentId)
    if (patientId) filter.patientId = String(patientId)
    const records = await treatmentRecordModel.find(filter).sort({ createdAt: -1 }).limit(500)
    return res.json({ success: true, records })
}

const listPatientTreatmentRecords = async (req, res) => {
    const { userId, appointmentId } = req.body
    const filter = { patientId: String(userId) }
    if (appointmentId) filter.appointmentId = String(appointmentId)
    const records = await treatmentRecordModel.find(filter).sort({ createdAt: -1 }).limit(500)
    return res.json({ success: true, records })
}

const createFollowUpAppointment = async (req, res) => {
    const { docId, appointmentId, slotDate, slotTime } = req.body
    if (!appointmentId || !slotDate || !slotTime) {
        return res.status(400).json({ success: false, message: 'Original appointment, date and time are required.' })
    }
    const original = await appointmentModel.findOne({ _id: appointmentId, docId })
    if (!original) return res.status(404).json({ success: false, message: 'Original appointment not found.' })
    const [year, month, day] = slotDate.split('-').map(Number)
    const snapshot = original.toObject()
    delete snapshot._id
    delete snapshot.__v
    snapshot.slotDate = `${day}_${month}_${year}`
    snapshot.slotTime = slotTime
    snapshot.parentAppointmentId = String(original._id)
    snapshot.followUpFor = String(original._id)
    snapshot.status = 'Requested'
    snapshot.cancelled = false
    snapshot.isCompleted = false
    snapshot.payment = false
    snapshot.hasReview = false
    snapshot.review = {}
    snapshot.statusHistory = [{ status: 'Requested', changedByRole: 'doctor', changedById: String(docId), reason: 'Follow-up appointment requested', changedAt: new Date() }]
    snapshot.date = Date.now()
    const followUp = await appointmentModel.create(snapshot)
    return res.status(201).json({ success: true, appointmentId: followUp._id })
}

export {
    createTreatmentRecord,
    listDoctorTreatmentRecords,
    listPatientTreatmentRecords,
    createFollowUpAppointment
}
