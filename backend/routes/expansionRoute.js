import express from 'express'
import authUser from '../middleware/authUser.js'
import authDoctor from '../middleware/authDoctor.js'
import authAdmin from '../middleware/authAdmin.js'
import {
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
} from '../controllers/expansionController.js'

const expansionRouter = express.Router()

const requireExpansionFeatures = (req, res, next) => {
    if (process.env.ENABLE_EXPANSION_FEATURES !== 'true') {
        return res.status(503).json({
            success: false,
            message: 'This healthcare expansion feature is not enabled.'
        })
    }
    next()
}

expansionRouter.use(requireExpansionFeatures)

expansionRouter.get('/professionals', listHealthcareProfessionals)
expansionRouter.post('/professionals/admin/create', authAdmin, createHealthcareProfessional)
expansionRouter.post('/consultations/create', authUser, createOnlineConsultation)
expansionRouter.get('/consultations/mine', authUser, listPatientConsultations)
expansionRouter.post('/prescriptions/doctor/draft', authDoctor, createPrescription)

expansionRouter.get('/laboratories', listLaboratories)
expansionRouter.post('/laboratories/admin/create', authAdmin, createLaboratory)
expansionRouter.get('/pharmacies', listPharmacies)
expansionRouter.post('/pharmacies/admin/create', authAdmin, createPharmacy)
expansionRouter.get('/memberships', listMemberships)
expansionRouter.post('/memberships/admin/create', authAdmin, createMembership)
expansionRouter.get('/content', listContent)
expansionRouter.post('/content/submit', authDoctor, submitContent)
expansionRouter.post('/clinic-appointments/create', authUser, createClinicAppointment)
expansionRouter.post('/laboratory-bookings/create', authUser, createLaboratoryBooking)
expansionRouter.post('/pharmacy-orders/create', authUser, createPharmacyOrder)
expansionRouter.post('/memberships/purchase', authUser, createMembershipPurchase)
expansionRouter.get('/hospitals', listHospitals)
expansionRouter.post('/hospitals/admin/create', authAdmin, createHospital)

export default expansionRouter
