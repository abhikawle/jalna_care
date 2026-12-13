import express from 'express'
import authDoctor from '../middleware/authDoctor.js'
import authAdmin from '../middleware/authAdmin.js'
import { uploadDocument } from '../middleware/documentUpload.js'
import { uploadProfessionalDocuments, listProfessionalDocuments, getSignedProfessionalDocument, deleteProfessionalDocument } from '../controllers/documentController.js'

const documentRouter = express.Router()

documentRouter.post('/doctor/upload', authDoctor, uploadDocument.array('documents', 5), uploadProfessionalDocuments)
documentRouter.get('/doctor/list', authDoctor, listProfessionalDocuments)
documentRouter.post('/doctor/signed-url/:documentId', authDoctor, getSignedProfessionalDocument)
documentRouter.post('/admin/signed-url/:documentId', authAdmin, getSignedProfessionalDocument)
documentRouter.post('/doctor/delete/:documentId', authDoctor, deleteProfessionalDocument)

export default documentRouter
