import healthcareProfessionalModel from '../models/healthcareProfessionalModel.js'
import onlineConsultationModel from '../models/onlineConsultationModel.js'
import digitalPrescriptionModel from '../models/digitalPrescriptionModel.js'
import laboratoryModel from '../models/laboratoryModel.js'
import pharmacyModel from '../models/pharmacyModel.js'
import healthcareMembershipModel from '../models/healthcareMembershipModel.js'
import healthcareContentModel from '../models/healthcareContentModel.js'
import clinicAppointmentModel from '../models/clinicAppointmentModel.js'
import laboratoryBookingModel from '../models/laboratoryBookingModel.js'
import pharmacyOrderModel from '../models/pharmacyOrderModel.js'
import membershipPurchaseModel from '../models/membershipPurchaseModel.js'
import hospitalFacilityModel from '../models/hospitalFacilityModel.js'

const listHealthcareProfessionals = async (req, res) => {
    const filter = { verificationStatus: 'approved', active: true }
    if (req.query.roleType) filter.roleType = String(req.query.roleType)
    const professionals = await healthcareProfessionalModel.find(filter).limit(100)
    return res.json({ success: true, professionals })
}

const createHealthcareProfessional = async (req, res) => {
    const { name, roleType, specialities = [], address = {}, consultationFee = 0 } = req.body
    if (!name?.trim() || !['doctor','clinic','hospital'].includes(roleType)) {
        return res.status(400).json({ success: false, message: 'Valid name and role type are required.' })
    }
    const professional = await healthcareProfessionalModel.create({
        name: name.trim(),
        roleType,
        specialities: Array.isArray(specialities) ? specialities : [],
        address,
        consultationFee: Number(consultationFee) || 0
    })
    return res.status(201).json({ success: true, professional })
}

const createOnlineConsultation = async (req, res) => {
    const { userId, professionalId, professionalRole, type, scheduledAt } = req.body
    if (!professionalId || !['doctor','physiotherapist'].includes(professionalRole) || !['scheduled','instant','audio','video','chat'].includes(type)) {
        return res.status(400).json({ success: false, message: 'Valid professional and consultation type are required.' })
    }
    const consultation = await onlineConsultationModel.create({
        patientId: String(userId),
        professionalId: String(professionalId),
        professionalRole,
        type,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null
    })
    return res.status(201).json({ success: true, consultation })
}

const listPatientConsultations = async (req, res) => {
    const consultations = await onlineConsultationModel.find({ patientId: String(req.body.userId) }).sort({ createdAt: -1 })
    return res.json({ success: true, consultations })
}

const createPrescription = async (req, res) => {
    const { docId, consultationId, patientId, medicines = [], advice = '' } = req.body
    const consultation = await onlineConsultationModel.findOne({ _id: consultationId, professionalId: String(docId) })
    if (!consultation) return res.status(404).json({ success: false, message: 'Authorized consultation not found.' })
    if (consultation.status !== 'completed') return res.status(409).json({ success: false, message: 'A prescription is only allowed after completed consultation.' })
    const prescription = await digitalPrescriptionModel.create({
        consultationId,
        patientId,
        professionalId: String(docId),
        authorizationVerified: false,
        scopeApproved: false,
        medicines,
        advice,
        status: 'draft'
    })
    return res.status(201).json({ success: true, prescription, notice: 'Prescription requires professional authorization verification before issuance.' })
}

const listLaboratories = async (_req, res) => {
    const laboratories = await laboratoryModel.find({ verificationStatus: 'approved', active: true })
    return res.json({ success: true, laboratories })
}

const createLaboratory = async (req, res) => {
    const laboratory = await laboratoryModel.create(req.body)
    return res.status(201).json({ success: true, laboratory })
}

const listPharmacies = async (_req, res) => {
    const pharmacies = await pharmacyModel.find({ verificationStatus: 'approved', active: true })
    return res.json({ success: true, pharmacies })
}

const createPharmacy = async (req, res) => {
    const pharmacy = await pharmacyModel.create({ ...req.body, licenseRequiredForActivation: true })
    return res.status(201).json({ success: true, pharmacy })
}

const listMemberships = async (_req, res) => {
    const memberships = await healthcareMembershipModel.find({ active: true }).sort({ createdAt: -1 })
    return res.json({ success: true, memberships })
}

const createMembership = async (req, res) => {
    const membership = await healthcareMembershipModel.create({ ...req.body, active: false })
    return res.status(201).json({ success: true, membership, notice: 'Membership activation requires separate approval.' })
}

const listContent = async (_req, res) => {
    const content = await healthcareContentModel.find({ reviewStatus: 'approved', active: true }).sort({ createdAt: -1 })
    return res.json({ success: true, content })
}

const submitContent = async (req, res) => {
    const { title, category, body, docId } = req.body
    if (!title?.trim() || !category?.trim() || !body?.trim()) {
        return res.status(400).json({ success: false, message: 'Title, category and body are required.' })
    }
    const content = await healthcareContentModel.create({ title, category, body, authorId: String(docId || 'unknown'), reviewStatus: 'pending-review' })
    return res.status(201).json({ success: true, content })
}

const createClinicAppointment = async (req, res) => {
    const { userId, professionalId, facilityId = null, scheduledAt, consultationFee = 0 } = req.body
    if (!professionalId || !scheduledAt) return res.status(400).json({ success: false, message: 'Professional and schedule are required.' })
    const clinicAppointment = await clinicAppointmentModel.create({
        patientId: String(userId),
        professionalId: String(professionalId),
        facilityId,
        scheduledAt: new Date(scheduledAt),
        consultationFee: Number(consultationFee) || 0
    })
    return res.status(201).json({ success: true, appointment: clinicAppointment })
}

const createLaboratoryBooking = async (req, res) => {
    const { userId, laboratoryId, testNames = [], homeCollection = false, address = null, scheduledAt = null } = req.body
    if (!laboratoryId) return res.status(400).json({ success: false, message: 'Laboratory is required.' })
    const laboratory = await laboratoryModel.findOne({ _id: laboratoryId, verificationStatus: 'approved', active: true })
    if (!laboratory) return res.status(404).json({ success: false, message: 'Approved laboratory not found.' })
    const booking = await laboratoryBookingModel.create({
        patientId: String(userId),
        laboratoryId,
        testNames: Array.isArray(testNames) ? testNames : [],
        homeCollection: homeCollection === true,
        address,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null
    })
    return res.status(201).json({ success: true, booking })
}

const createPharmacyOrder = async (req, res) => {
    const { userId, pharmacyId, prescriptionId = null, items = [], deliveryAddress = null } = req.body
    if (!pharmacyId) return res.status(400).json({ success: false, message: 'Pharmacy is required.' })
    const pharmacy = await pharmacyModel.findOne({ _id: pharmacyId, verificationStatus: 'approved', active: true })
    if (!pharmacy) return res.status(404).json({ success: false, message: 'Approved pharmacy not found.' })
    const order = await pharmacyOrderModel.create({
        patientId: String(userId),
        pharmacyId,
        prescriptionId,
        items: Array.isArray(items) ? items : [],
        deliveryAddress,
        licensedReviewRequired: true
    })
    return res.status(201).json({ success: true, order })
}

const createMembershipPurchase = async (req, res) => {
    const { userId, membershipId } = req.body
    const membership = await healthcareMembershipModel.findOne({ _id: membershipId, active: true })
    if (!membership) return res.status(404).json({ success: false, message: 'Active membership not found.' })
    const purchase = await membershipPurchaseModel.create({
        userId: String(userId),
        membershipId,
        expiresAt: new Date(Date.now() + membership.durationDays * 24 * 60 * 60 * 1000)
    })
    return res.status(201).json({ success: true, purchase })
}

const listHospitals = async (req, res) => {
    const filter = { verificationStatus: 'approved', active: true }
    if (req.query.type) filter.type = String(req.query.type)
    const hospitals = await hospitalFacilityModel.find(filter).limit(100)
    return res.json({ success: true, hospitals })
}

const createHospital = async (req, res) => {
    const { name, type, specialties = [], address = {} } = req.body
    if (!name?.trim() || !['hospital','surgery-center','rehabilitation-center'].includes(type)) {
        return res.status(400).json({ success: false, message: 'Valid hospital name and type are required.' })
    }
    const hospital = await hospitalFacilityModel.create({ name, type, specialties, address })
    return res.status(201).json({ success: true, hospital })
}

export {
    listHealthcareProfessionals,
    createHealthcareProfessional,
    createOnlineConsultation,
    listPatientConsultations,
    createPrescription,
    listLaboratories,
    createLaboratory,
    listPharmacies,
    createPharmacy,
    listMemberships,
    createMembership,
    listContent,
    submitContent,
    createClinicAppointment,
    createLaboratoryBooking,
    createPharmacyOrder,
    createMembershipPurchase,
    listHospitals,
    createHospital
}
