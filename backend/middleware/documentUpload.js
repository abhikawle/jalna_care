import multer from 'multer'

const storage = multer.memoryStorage()

const uploadDocument = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024, files: 5 },
    fileFilter: (_req, file, callback) => {
        if (!['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
            return callback(new Error('Only PDF, JPG, PNG, and WebP documents are allowed'))
        }
        callback(null, true)
    }
})

const validateDocumentSignature = (buffer, mimeType) => {
    if (!Buffer.isBuffer(buffer) || buffer.length < 8) return false
    if (mimeType === 'application/pdf') return buffer.subarray(0, 5).toString('ascii') === '%PDF-'
    if (mimeType === 'image/jpeg') return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
    if (mimeType === 'image/png') return buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
    if (mimeType === 'image/webp') return buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    return false
}

export { uploadDocument, validateDocumentSignature }
