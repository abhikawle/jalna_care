import notificationModel from '../models/notificationModel.js'

const createNotification = async ({
    recipientRole,
    recipientId,
    type,
    title,
    message,
    dedupeKey = null
}) => {
    if (!recipientRole || !recipientId || !type || !title || !message) {
        throw new Error('Notification fields are incomplete.')
    }
    try {
        if (dedupeKey) {
            return notificationModel.findOneAndUpdate(
                { dedupeKey },
                { recipientRole, recipientId, type, title, message, dedupeKey },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            )
        }
        return notificationModel.create({ recipientRole, recipientId, type, title, message })
    } catch (error) {
        return null
    }
}

export { createNotification }
