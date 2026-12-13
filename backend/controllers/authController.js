import bcrypt from 'bcrypt'
import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import userModel from '../models/userModel.js'
import otpModel from '../models/otpModel.js'
import nodemailer from 'nodemailer'

const normalizePhone = (value = '') => {
    const digits = String(value).replace(/\D/g, '')
    if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2)
    return digits
}

const isValidPhone = (phone) => /^[6-9]\d{9}$/.test(phone)
const hashOtp = (otp) => crypto.createHash('sha256').update(`${otp}:${process.env.OTP_HASH_SECRET || process.env.JWT_SECRET}`).digest('hex')

const twilioRequest = async (path, values) => {
    const credentials = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64')
    const response = await fetch(`https://verify.twilio.com/v2/Services/${process.env.TWILIO_VERIFY_SERVICE_SID}${path}`, {
        method: 'POST',
        headers: { Authorization: `Basic ${credentials}`, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(values)
    })
    const details = await response.json().catch(() => ({}))
    if (!response.ok) {
        const error = new Error(details.message || 'Twilio Verify rejected the OTP request.')
        error.statusCode = response.status
        throw error
    }
    return details
}

const sendVerifyOtp = (phone) => twilioRequest('/Verifications.json', { To: `+91${phone}`, Channel: 'sms' })
const checkVerifyOtp = (phone, otp) => twilioRequest('/VerificationCheck.json', { To: `+91${phone}`, Code: otp })

const sendEmailOtp = async (email, otp) => {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD) return false
    const transporter = nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT || 465), secure: Number(SMTP_PORT || 465) === 465, auth: { user: SMTP_USER, pass: SMTP_PASSWORD } })
    await transporter.sendMail({ from: SMTP_FROM || SMTP_USER, to: email, subject: 'RehabSphere verification code', text: `Your RehabSphere verification code is ${otp}. It expires in 5 minutes.` })
    return true
}

const sendSms = async (phone, otp) => {
    const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER } = process.env
    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER) {
        if (process.env.NODE_ENV !== 'production') console.log(`OTP delivery is not configured for ${phone}`)
        return false
    }

    const body = new URLSearchParams({
        To: `+91${phone}`,
        From: TWILIO_PHONE_NUMBER,
        Body: `Your RehabSphere verification code is ${otp}. It expires in 5 minutes.`
    })
    const credentials = Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString('base64')
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`, {
        method: 'POST',
        headers: { Authorization: `Basic ${credentials}`, 'Content-Type': 'application/x-www-form-urlencoded' },
        body
    })
    if (!response.ok) {
        let message = 'Twilio rejected the OTP request.'
        try {
            const details = await response.json()
            if (details.message) message = details.message
        } catch {
            // Keep a useful fallback when Twilio does not return JSON.
        }
        const error = new Error(message)
        error.statusCode = response.status
        throw error
    }
    return true
}

const sendOtp = async (req, res) => {
    try {
        const channel = req.body.channel || 'phone'
        const email = String(req.body.email || '').trim().toLowerCase()
        const phone = normalizePhone(req.body.phone)
        const identifier = channel === 'email' ? email : phone
        const purpose = req.body.purpose || 'login'
        if (channel === 'email' ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) : !isValidPhone(phone)) return res.status(400).json({ success: false, message: channel === 'email' ? 'Enter a valid email address.' : 'Enter a valid Indian mobile number.' })
        if (!['login', 'register', 'forgot-password'].includes(purpose)) return res.status(400).json({ success: false, message: 'Invalid OTP purpose.' })

        const user = await userModel.findOne(channel === 'email' ? { email } : { phone })
        if (purpose === 'login' && !user) return res.status(404).json({ success: false, message: 'No account found for this phone number.' })
        if (purpose === 'register' && user) return res.status(409).json({ success: false, message: 'This phone number is already registered.' })
        if (purpose === 'forgot-password' && !user) return res.status(404).json({ success: false, message: 'No account found for this phone number.' })

        const useTwilioVerify = channel === 'phone' && Boolean(process.env.TWILIO_VERIFY_SERVICE_SID)
        let delivered = false
        if (useTwilioVerify) {
            await sendVerifyOtp(phone)
            delivered = true
        } else {
            const otp = String(crypto.randomInt(100000, 1000000))
            await otpModel.findOneAndUpdate(
                { identifier, purpose },
                { otpHash: hashOtp(otp), expiresAt: new Date(Date.now() + 5 * 60 * 1000), attempts: 0 },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            )
            delivered = channel === 'email' ? await sendEmailOtp(email, otp) : await sendSms(phone, otp)
        }
        if (!delivered && process.env.NODE_ENV === 'production') return res.status(503).json({ success: false, message: channel === 'email' ? 'Email OTP is not configured. Add SMTP_HOST, SMTP_USER, and SMTP_PASSWORD on Render.' : 'OTP service is not configured. Add Twilio Verify or Messaging credentials on Render.' })
        return res.json({ success: true, message: 'OTP sent successfully.' })
    } catch (error) {
        console.log(error)
        return res.status(error.statusCode || 500).json({ success: false, message: error.message })
    }
}

const verifyOtp = async (req, res) => {
    try {
        const channel = req.body.channel || 'phone'
        const email = String(req.body.email || '').trim().toLowerCase()
        const phone = normalizePhone(req.body.phone)
        const identifier = channel === 'email' ? email : phone
        const purpose = req.body.purpose || 'login'
        const otp = String(req.body.otp || '')
        if (channel === 'phone' && process.env.TWILIO_VERIFY_SERVICE_SID) {
            const verification = await checkVerifyOtp(phone, otp)
            if (verification.status !== 'approved') return res.status(400).json({ success: false, message: 'Invalid or expired OTP.' })
        }

        const record = channel === 'phone' && process.env.TWILIO_VERIFY_SERVICE_SID ? null : await otpModel.findOne({ identifier, purpose })
        if (!(channel === 'phone' && process.env.TWILIO_VERIFY_SERVICE_SID) && (!record || record.expiresAt < new Date())) return res.status(400).json({ success: false, message: 'OTP expired. Request a new code.' })
        if (!(channel === 'phone' && process.env.TWILIO_VERIFY_SERVICE_SID) && record.attempts >= 5) return res.status(429).json({ success: false, message: 'Too many attempts. Request a new code.' })
        if (!(channel === 'phone' && process.env.TWILIO_VERIFY_SERVICE_SID) && (!/^\d{6}$/.test(otp) || hashOtp(otp) !== record.otpHash)) {
            await otpModel.updateOne({ _id: record._id }, { $inc: { attempts: 1 } })
            return res.status(400).json({ success: false, message: 'Invalid OTP.' })
        }
        if (record) await otpModel.deleteOne({ _id: record._id })

        if (purpose === 'register') {
            const { name } = req.body
            if (!name?.trim()) return res.status(400).json({ success: false, message: 'Name is required.' })
            const password = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10)
            const user = await userModel.create({ name: name.trim(), ...(channel === 'email' ? { email } : { phone }), password })
            return res.json({ success: true, token: jwt.sign({ id: user._id, role: 'patient' }, process.env.JWT_SECRET, { expiresIn: '1h' }) })
        }
        if (purpose === 'forgot-password') {
            return res.json({ success: true, resetToken: jwt.sign({ phone, purpose: 'password-reset' }, process.env.JWT_SECRET, { expiresIn: '10m' }) })
        }
        const user = await userModel.findOne(channel === 'email' ? { email } : { phone })
        return res.json({ success: true, token: jwt.sign({ id: user._id, role: 'patient' }, process.env.JWT_SECRET, { expiresIn: '1h' }) })
    } catch (error) {
        console.log(error)
        return res.status(error.statusCode || 500).json({ success: false, message: error.message })
    }
}

const resetPassword = async (req, res) => {
    try {
        const decoded = jwt.verify(req.body.resetToken, process.env.JWT_SECRET)
        if (decoded.purpose !== 'password-reset' || !req.body.password || req.body.password.length < 8) return res.status(400).json({ success: false, message: 'Use a valid reset token and password of at least 8 characters.' })
        await userModel.findOneAndUpdate({ phone: decoded.phone }, { password: await bcrypt.hash(req.body.password, 10) })
        return res.json({ success: true, message: 'Password reset successfully.' })
    } catch (error) {
        return res.status(400).json({ success: false, message: 'Reset token expired. Start again.' })
    }
}

export { sendOtp, verifyOtp, resetPassword }
