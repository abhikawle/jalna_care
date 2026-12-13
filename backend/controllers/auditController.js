import auditLogModel from '../models/auditLogModel.js'

const listAuditLogs = async (req, res) => {
    try {
        const { actorRole, targetType, limit = 200 } = req.query
        const filter = {}
        if (actorRole) filter.actorRole = String(actorRole)
        if (targetType) filter.targetType = String(targetType)
        const safeLimit = Math.min(500, Math.max(1, Number(limit) || 200))
        const logs = await auditLogModel.find(filter)
            .sort({ createdAt: -1 })
            .limit(safeLimit)
        return res.json({ success: true, logs })
    } catch (error) {
        console.error('Unable to retrieve audit logs:', error)
        return res.status(500).json({ success: false, message: 'Unable to retrieve audit logs.' })
    }
}

export { listAuditLogs }
