import { v2 as cloudinary } from 'cloudinary'
import professionalDocumentModel from '../models/professionalDocumentModel.js'
import doctorModel from '../models/doctorModel.js'
import { validateDocumentSignature } from '../middleware/documentUpload.js'
import crypto from 'crypto'

const isCloudinaryConfigured = () =>
    Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)

const uploadBuffer = (buffer, publicId) => new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
        { public_id: publicId, folder: 'smartcare/physiotherapist-documents', type: 'authenticated', resource_type: 'auto' },
        (error, result) => error ? reject(error) : resolve(result)
    )
    stream.end(buffer)
})

const createSignedDocumentUrl = (document) => {
    if (typeof cloudinary.utils?.private_download_url === 'function') {
        return cloudinary.utils.private_download_url(document.publicId, document.format || 'jpg', {
            expires_at: Math.floor(Date.now() / 1000) + 300,
            attachment: false
        })
    }
    return cloudinary.url(document.publicId, {
        secure: true,
        sign_url: true,
        type: 'authenticated',
        expires_at: Math.floor(Date.now() / 1000) + 300
    })
}

const uploadProfessionalDocuments = async (req, res) => {
    try {
        if (!isCloudinaryConfigured()) {
            return res.status(503).json({ success: false, message: 'Private document storage is not configured.' })
        }
        if (!req.files?.length) return res.status(400).json({ success: false, message: 'Select at least one document.' })
        const doctor = await doctorModel.findById(req.body.docId)
        if (!doctor) return res.status(404).json({ success: false, message: 'Physiotherapist account not found.' })

        const saved = []
        for (const file of req.files) {
            if (!validateDocumentSignature(file.buffer, file.mimetype)) {
                return res.status(400).json({ success: false, message: 'File content does not match the declared document type.' })
            }
            if (file.size > 5 * 1024 * 1024) {
                return res.status(400).json({ success: false, message: 'Document size exceeds 5 MB.' })
            }
            const documentType = ['degree','diploma','registration','other'].includes(req.body.documentType)
                ? req.body.documentType
                : 'other'
            const publicId = `verification_${req.body.docId}_${Date.now()}_${cryptoRandomSuffix()}`
            const result = await uploadBuffer(file.buffer, publicId)
            const document = await professionalDocumentModel.create({
                docId: String(req.body.docId),
                documentType,
                originalName: file.originalname,
                mimeType: file.mimetype,
                size: file.size,
                publicId: result.public_id,
                format: result.format || '',
                accessLog: [{
                    actorRole: 'doctor',
                    actorId: String(req.body.docId),
                    action: 'upload'
                }]
            })
            saved.push({
                _id: document._id,
                documentType: document.documentType,
                originalName: document.originalName,
                size: document.size,
                status: document.status,
                uploadedAt: document.uploadedAt
            })
        }
        await doctorModel.findByIdAndUpdate(req.body.docId, {
            verificationStatus: 'Pending Verification',
            active: false,
            isVerified: false,
            $push: {
                verificationHistory: {
                    status: 'Pending Verification',
                    reason: 'Professional documents submitted',
                    adminId: null,
                    at: new Date()
                }
            }
        })
        return res.status(201).json({ success: true, documents: saved, message: 'Documents uploaded securely for verification.' })
    } catch (error) {
        console.log(error)
        return res.status(error.statusCode || 500).json({ success: false, message: 'Unable to upload verification documents.' })
    }
}

const cryptoRandomSuffix = () => crypto.randomBytes(6).toString('hex')

const listProfessionalDocuments = async (req, res) => {
    try {
        const { docId } = req.body
        const documents = await professionalDocumentModel.find({ docId: String(docId), status: { $ne: 'deleted' } })
            .select('_id documentType originalName mimeType size status uploadedAt')
            .sort({ uploadedAt: -1 })
        return res.json({ success: true, documents })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Unable to list documents.' })
    }
}

const getSignedProfessionalDocument = async (req, res) => {
    try {
        const { documentId } = req.params
        const document = await professionalDocumentModel.findById(documentId)
        if (!document || document.status === 'deleted') return res.status(404).json({ success: false, message: 'Document not found.' })
        const canView = req.body.role === 'admin' ||
            (req.body.role === 'doctor' && String(document.docId) === String(req.body.docId))
        if (!canView) return res.status(403).json({ success: false, message: 'Not authorized to view this document.' })
        document.accessLog.push({
            actorRole: req.body.role,
            actorId: String(req.body.role === 'admin' ? req.body.adminId || 'admin' : req.body.docId),
            action: 'view'
        })
        await document.save()
        return res.json({ success: true, url: createSignedDocumentUrl(document), expiresInSeconds: 300 })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Unable to authorize document access.' })
    }
}

const deleteProfessionalDocument = async (req, res) => {
    try {
        const { documentId } = req.params
        const document = await professionalDocumentModel.findById(documentId)
        if (!document || document.status === 'deleted') return res.status(404).json({ success: false, message: 'Document not found.' })
        const canDelete = req.body.role === 'admin' ||
            (req.body.role === 'doctor' && String(document.docId) === String(req.body.docId))
        if (!canDelete) return res.status(403).json({ success: false, message: 'Not authorized to delete this document.' })
        await cloudinary.uploader.destroy(document.publicId, { invalidate: true, type: 'authenticated' })
        document.status = 'deleted'
        document.deletedAt = new Date()
        document.accessLog.push({
            actorRole: req.body.role,
            actorId: String(req.body.role === 'admin' ? req.body.adminId || 'admin' : req.body.docId),
            action: 'delete'
        })
        await document.save()
        return res.json({ success: true, message: 'Document deleted securely.' })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Unable to delete document.' })
    }
}

export {
    uploadProfessionalDocuments,
    listProfessionalDocuments,
    getSignedProfessionalDocument,
    deleteProfessionalDocument
}
