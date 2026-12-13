import jwt from 'jsonwebtoken'

const getTokenFromRequest = (req) => {
    const authorization = req.headers.authorization || req.headers.Authorization
    const bearerToken = authorization && authorization.startsWith('Bearer ') ? authorization.slice(7) : null

    const rawToken = req.headers.token || req.headers.Token || req.headers['x-auth-token'] || bearerToken
    return rawToken
}

// user authentication middleware
const authUser = async (req, res, next) => {
    req.body = req.body || {}
    const token = getTokenFromRequest(req)
    if (!token) {
        return res.status(401).json({ success: false, message: 'Not Authorized Login Again' })
    }
    try {
        const token_decode = jwt.verify(token, process.env.JWT_SECRET)
        if (token_decode.role !== 'patient') {
            return res.status(403).json({ success: false, message: 'Not authorized for patient access.' })
        }
        if (!token_decode.id) {
            return res.status(401).json({ success: false, message: 'Session is invalid. Please sign in again.' })
        }
        req.body.userId = token_decode.id
        req.body.notificationRole = 'patient'
        req.body.notificationRecipientId = token_decode.id
        next()
    } catch (error) {
        res.status(401).json({ success: false, message: 'Session expired. Please sign in again.' })
    }
}

export default authUser;