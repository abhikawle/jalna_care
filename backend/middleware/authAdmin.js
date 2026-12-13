import jwt from "jsonwebtoken"

const getAdminTokenFromRequest = (req) => {
    const authorization = req.headers.authorization || req.headers.Authorization
    const bearerToken = authorization && authorization.startsWith('Bearer ') ? authorization.slice(7) : null
    return req.headers.atoken || req.headers.aToken || req.headers['a-token'] || bearerToken
}

// admin authentication middleware
const authAdmin = async (req, res, next) => {
    req.body = req.body || {}
    try {
        const atoken = getAdminTokenFromRequest(req)
        if (!atoken) {
            return res.json({ success: false, message: 'Not Authorized Login Again' })
        }

        const decoded = jwt.verify(atoken, process.env.JWT_SECRET)
        if (!decoded || decoded.role !== 'admin' || decoded.email !== process.env.ADMIN_EMAIL) {
            return res.status(403).json({ success: false, message: 'Not Authorized Login Again' })
        }

        req.body.role = 'admin'
        req.body.adminId = decoded.email
        next()
    } catch (error) {
        res.status(401).json({ success: false, message: 'Admin session expired. Please sign in again.' })
    }
}

export default authAdmin;