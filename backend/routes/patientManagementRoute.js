import express from 'express'
import authUser from '../middleware/authUser.js'
import {
    listSavedAddresses,
    addSavedAddress,
    updateSavedAddress,
    deleteSavedAddress,
    listFamilyMembers,
    saveFamilyMember,
    deleteFamilyMember,
    recordConsent,
    exportPatientData,
    requestAccountDeletion,
    cancelAccountDeletion,
    changePassword,
    toggleFavoriteDoctor,
    recordRecentDoctor
} from '../controllers/patientManagementController.js'

const patientManagementRouter = express.Router()

patientManagementRouter.get('/addresses', authUser, listSavedAddresses)
patientManagementRouter.post('/addresses/add', authUser, addSavedAddress)
patientManagementRouter.post('/addresses/update', authUser, updateSavedAddress)
patientManagementRouter.post('/addresses/delete', authUser, deleteSavedAddress)

patientManagementRouter.get('/family', authUser, listFamilyMembers)
patientManagementRouter.post('/family/save', authUser, saveFamilyMember)
patientManagementRouter.post('/family/delete', authUser, deleteFamilyMember)

patientManagementRouter.post('/consent', authUser, recordConsent)
patientManagementRouter.post('/export', authUser, exportPatientData)
patientManagementRouter.post('/deletion-request', authUser, requestAccountDeletion)
patientManagementRouter.post('/deletion-request/cancel', authUser, cancelAccountDeletion)
patientManagementRouter.post('/change-password', authUser, changePassword)

patientManagementRouter.post('/favorite-doctor', authUser, toggleFavoriteDoctor)
patientManagementRouter.post('/recent-doctor', authUser, recordRecentDoctor)

export default patientManagementRouter
