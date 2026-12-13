import appointmentModel from '../models/appointmentModel.js'
import safetyReportModel from '../models/safetyReportModel.js'
import doctorModel from '../models/doctorModel.js'

const allowedCategories = ['misconduct','incorrect-details','unsafe-conditions','appointment-dispute','harassment','fraud','other']

const submitSafetyReport = async (req, res) => {
    const { reporterRole, reporterId, subjectRole, subjectId, appointmentId, category, description } = req.body
    if (!reporterRole || !reporterId || !subjectRole || !category || !description?.trim()) {
        return res.status(400).json({ success: false, message: 'Safety report details are required.' })
    }
    if (!allowedCategories.includes(category) || description.trim().length > 2000) {
        return res.status(400).json({ success: false, message: 'Invalid safety report.' })
    }
    if (appointmentId) {
        const ownsAppointment = reporterRole === 'patient'
            ? await appointmentModel.exists({ _id: appointmentId, userId: reporterId })
            : await appointmentModel.exists({ _id: appointmentId, docId: reporterId })
        if (!ownsAppointment) return res.status(403).json({ success: false, message: 'You cannot report this appointment.' })
    }
    const report = await safetyReportModel.create({
        reporterRole,
        reporterId,
        subjectRole,
        subjectId: subjectId || null,
        appointmentId: appointmentId || null,
        category,
        description: description.trim()
    })
    return res.status(201).json({ success: true, reportId: report._id })
}

const getSafetyReports = async (_req, res) => {
    const reports = await safetyReportModel.find({}).sort({ createdAt: -1 }).limit(200)
    return res.json({ success: true, reports })
}

const reviewSafetyReport = async (req, res) => {
    const { reportId, status, resolution = '' } = req.body
    if (!reportId || !['open','under-review','resolved','dismissed'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Valid report and status are required.' })
    }
    const report = await safetyReportModel.findByIdAndUpdate(
        reportId,
        { status, resolution: String(resolution).trim().slice(0, 1000), reviewedBy: req.body.adminId || 'admin', reviewedAt: new Date() },
        { new: true }
    )
    if (!report) return res.status(404).json({ success: false, message: 'Safety report not found.' })
    return res.json({ success: true, report })
}

export { submitSafetyReport, getSafetyReports, reviewSafetyReport }
