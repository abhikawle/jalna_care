import multer from "multer";
import crypto from "crypto";
import path from "path";

const storage = multer.diskStorage({
    filename: function (_req, file, callback) {
        const extension = path.extname(file.originalname).toLowerCase()
        callback(null, `${crypto.randomUUID()}${extension}`)
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
            return callback(new Error('Only JPG, PNG, and WebP images are allowed'))
        }
        callback(null, true)
    }
})

export default upload