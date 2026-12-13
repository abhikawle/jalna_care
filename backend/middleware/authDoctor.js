import jwt from 'jsonwebtoken'

const getDoctorTokenFromRequest = (req) => {
    const authorization = req.headers.authorization || req.headers.Authorization
    const bearerToken = authorization && authorization.startsWith('Bearer ') ? authorization.slice(7) : null
    return req.headers.dtoken || req.headers.dToken || req.headers['d-token'] || bearerToken
}

// doctor authentication middleware
const authDoctor = async (req, res, next) => {
    req.body = req.body || {}
    const dtoken = getDoctorTokenFromRequest(req)
    if (!dtoken) {
        return res.json({ success: false, message: 'Not Authorized Login Again' })
    }
    try {
        const token_decode = jwt.verify(dtoken, process.env.JWT_SECRET)
        if (token_decode.role !== 'doctor' || !token_decode.id) {
            return res.status(403).json({ success: false, message: 'Not authorized for physiotherapist access.' })
        }
        req.body.docId = token_decode.id
        req.body.role = 'doctor'
        next()
    } catch (error) {
        res.status(401).json({ success: false, message: 'Session expired. Please sign in again.' })
    }
}

export default authDoctor;