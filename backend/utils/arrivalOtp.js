import crypto from 'crypto'

const hashArrivalOtp = (appointmentId, otp) =>
    crypto.createHash('sha256')
        .update(`${appointmentId}:${otp}:${process.env.OTP_HASH_SECRET || process.env.JWT_SECRET || 'change-this-secret'}`)
        .digest('hex')

const generateArrivalOtp = () => String(crypto.randomInt(100000, 1000000))

export { hashArrivalOtp, generateArrivalOtp }
