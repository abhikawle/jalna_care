import notificationModel from '../models/notificationModel.js'

const getNotifications = async (req, res) => {
    const role = req.body.notificationRole
    const recipientId = req.body.notificationRecipientId
    if (!role || !recipientId) return res.status(401).json({ success: false, message: 'Notification recipient is missing.' })
    const notifications = await notificationModel.find({ recipientRole: role, recipientId: String(recipientId) })
        .sort({ createdAt: -1 })
        .limit(100)
    return res.json({ success: true, notifications })
}

const markNotificationRead = async (req, res) => {
    const { notificationId } = req.body
    const role = req.body.notificationRole
    const recipientId = req.body.notificationRecipientId
    const notification = await notificationModel.findOneAndUpdate(
        { _id: notificationId, recipientRole: role, recipientId: String(recipientId) },
        { read: true },
        { new: true }
    )
    if (!notification) return res.status(404).json({ success: false, message: 'Notification not found.' })
    return res.json({ success: true, notification })
}

export { getNotifications, markNotificationRead }
