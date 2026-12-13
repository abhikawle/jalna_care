import crypto from 'crypto'
import bcrypt from 'bcrypt'
import userModel from '../models/userModel.js'
import appointmentModel from '../models/appointmentModel.js'

const normalizeAddress = (address) => ({
    label: ['Home','Work','Other'].includes(address.label) ? address.label : 'Other',
    line1: String(address.line1 || '').trim().slice(0, 300),
    line2: String(address.line2 || '').trim().slice(0, 300),
    city: String(address.city || '').trim().slice(0, 100),
    state: String(address.state || 'Maharashtra').trim().slice(0, 100),
    taluka: String(address.taluka || '').trim().slice(0, 100),
    village: String(address.village || '').trim().slice(0, 100),
    zipcode: String(address.zipcode || '').trim().slice(0, 12),
    landmark: String(address.landmark || '').trim().slice(0, 300),
    latitude: address.latitude === undefined || address.latitude === '' ? null : Number(address.latitude),
    longitude: address.longitude === undefined || address.longitude === '' ? null : Number(address.longitude),
    isDefault: address.isDefault === true
})

const listSavedAddresses = async (req, res) => {
    const user = await userModel.findById(req.body.userId).select('savedAddresses')
    return res.json({ success: true, addresses: user?.savedAddresses || [] })
}

const addSavedAddress = async (req, res) => {
    const address = normalizeAddress(req.body.address || {})
    if (!address.line1 || !address.city || !address.zipcode ||
        (address.latitude !== null && (!Number.isFinite(address.latitude) || address.latitude < -90 || address.latitude > 90)) ||
        (address.longitude !== null && (!Number.isFinite(address.longitude) || address.longitude < -180 || address.longitude > 180))) {
        return res.status(400).json({ success: false, message: 'A complete address and valid coordinates are required.' })
    }
    const user = await userModel.findById(req.body.userId)
    if (!user) return res.status(404).json({ success: false, message: 'Patient account not found.' })
    if (address.isDefault) user.savedAddresses.forEach((item) => { item.isDefault = false })
    if (user.savedAddresses.length === 0) address.isDefault = true
    user.savedAddresses.push(address)
    await user.save()
    return res.status(201).json({ success: true, address: user.savedAddresses[user.savedAddresses.length - 1] })
}

const updateSavedAddress = async (req, res) => {
    const { addressId, address } = req.body
    const user = await userModel.findById(req.body.userId)
    if (!user) return res.status(404).json({ success: false, message: 'Patient account not found.' })
    const existing = user.savedAddresses.id(addressId)
    if (!existing) return res.status(404).json({ success: false, message: 'Saved address not found.' })
    const normalized = normalizeAddress(address)
    if (normalized.isDefault) user.savedAddresses.forEach((item) => { item.isDefault = false })
    Object.assign(existing, normalized, { updatedAt: new Date() })
    await user.save()
    return res.json({ success: true, address: existing })
}

const deleteSavedAddress = async (req, res) => {
    const { addressId } = req.body
    const user = await userModel.findById(req.body.userId)
    if (!user) return res.status(404).json({ success: false, message: 'Patient account not found.' })
    const existing = user.savedAddresses.id(addressId)
    if (!existing) return res.status(404).json({ success: false, message: 'Saved address not found.' })
    existing.deleteOne()
    await user.save()
    return res.json({ success: true, message: 'Saved address deleted. Historical appointment addresses are preserved.' })
}

const listFamilyMembers = async (req, res) => {
    const user = await userModel.findById(req.body.userId).select('familyMembers')
    return res.json({ success: true, familyMembers: user?.familyMembers || [] })
}

const saveFamilyMember = async (req, res) => {
    const { familyMemberId, familyMember } = req.body
    if (!familyMember?.name?.trim()) return res.status(400).json({ success: false, message: 'Family member name is required.' })
    const age = familyMember.age === '' || familyMember.age === undefined ? null : Number(familyMember.age)
    if (age !== null && (!Number.isInteger(age) || age < 0 || age > 120)) {
        return res.status(400).json({ success: false, message: 'Enter a valid age.' })
    }
    const payload = {
        name: String(familyMember.name).trim().slice(0, 100),
        relationship: String(familyMember.relationship || '').trim().slice(0, 100),
        dob: String(familyMember.dob || '').slice(0, 20),
        age,
        healthInformation: String(familyMember.healthInformation || '').trim().slice(0, 2000),
        guardianConsent: age !== null && age < 18 ? familyMember.guardianConsent === true : true,
        updatedAt: new Date()
    }
    if (age !== null && age < 18 && payload.guardianConsent !== true) {
        return res.status(400).json({ success: false, message: 'Guardian consent is required for a minor family member.' })
    }
    const user = await userModel.findById(req.body.userId)
    if (!user) return res.status(404).json({ success: false, message: 'Patient account not found.' })
    if (familyMemberId) {
        const existing = user.familyMembers.id(familyMemberId)
        if (!existing) return res.status(404).json({ success: false, message: 'Family member not found.' })
        Object.assign(existing, payload)
        await user.save()
        return res.json({ success: true, familyMember: existing })
    }
    payload.createdAt = new Date()
    user.familyMembers.push(payload)
    await user.save()
    return res.status(201).json({ success: true, familyMember: user.familyMembers[user.familyMembers.length - 1] })
}

const deleteFamilyMember = async (req, res) => {
    const { familyMemberId } = req.body
    const user = await userModel.findById(req.body.userId)
    if (!user) return res.status(404).json({ success: false, message: 'Patient account not found.' })
    const existing = user.familyMembers.id(familyMemberId)
    if (!existing) return res.status(404).json({ success: false, message: 'Family member not found.' })
    existing.deleteOne()
    await user.save()
    return res.json({ success: true, message: 'Family member removed.' })
}

const recordConsent = async (req, res) => {
    const { type, version, granted } = req.body
    if (!type || !version || typeof granted !== 'boolean') {
        return res.status(400).json({ success: false, message: 'Consent type, policy version and granted status are required.' })
    }
    const user = await userModel.findByIdAndUpdate(
        req.body.userId,
        { $push: { consents: { type: String(type).slice(0, 100), version: String(version).slice(0, 50), granted, timestamp: new Date() } } },
        { new: true }
    ).select('consents')
    if (!user) return res.status(404).json({ success: false, message: 'Patient account not found.' })
    return res.json({ success: true, consents: user.consents })
}

const exportPatientData = async (req, res) => {
    const user = await userModel.findById(req.body.userId).select('-password')
    if (!user) return res.status(404).json({ success: false, message: 'Patient account not found.' })
    const appointments = await appointmentModel.find({ userId: String(req.body.userId) }).select('-__v')
    await userModel.findByIdAndUpdate(req.body.userId, { dataExportRequestedAt: new Date() })
    return res.json({
        success: true,
        exportId: crypto.randomUUID(),
        generatedAt: new Date().toISOString(),
        profile: user,
        appointments
    })
}

const requestAccountDeletion = async (req, res) => {
    const { reason = '' } = req.body
    await userModel.findByIdAndUpdate(req.body.userId, {
        accountDeletionRequest: {
            requested: true,
            requestedAt: new Date(),
            reason: String(reason).trim().slice(0, 1000),
            status: 'pending'
        }
    })
    return res.status(202).json({ success: true, message: 'Account deletion request submitted for controlled review.' })
}

const cancelAccountDeletion = async (req, res) => {
    await userModel.findByIdAndUpdate(req.body.userId, {
        accountDeletionRequest: {
            requested: false,
            requestedAt: null,
            reason: '',
            status: 'cancelled'
        }
    })
    return res.json({ success: true, message: 'Account deletion request cancelled.' })
}

const changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body
    if (!currentPassword || !newPassword || newPassword.length < 8) {
        return res.status(400).json({ success: false, message: 'Current password and a new password of at least 8 characters are required.' })
    }
    const user = await userModel.findById(req.body.userId)
    if (!user) return res.status(404).json({ success: false, message: 'Patient account not found.' })
    const matches = await bcrypt.compare(currentPassword, user.password)
    if (!matches) return res.status(401).json({ success: false, message: 'Current password is incorrect.' })
    user.password = await bcrypt.hash(newPassword, 10)
    await user.save()
    return res.json({ success: true, message: 'Password changed successfully.' })
}

const toggleFavoriteDoctor = async (req, res) => {
    const { docId } = req.body
    if (!/^[a-f\d]{24}$/i.test(String(docId || ''))) {
        return res.status(400).json({ success: false, message: 'Valid physiotherapist ID is required.' })
    }
    const user = await userModel.findById(req.body.userId)
    if (!user) return res.status(404).json({ success: false, message: 'Patient account not found.' })
    const isFavorite = user.favoriteDoctors.includes(String(docId))
    user.favoriteDoctors = isFavorite
        ? user.favoriteDoctors.filter((item) => item !== String(docId))
        : [...user.favoriteDoctors, String(docId)]
    await user.save()
    return res.json({ success: true, favorite: !isFavorite, favoriteDoctors: user.favoriteDoctors })
}

const recordRecentDoctor = async (req, res) => {
    const { docId } = req.body
    if (!/^[a-f\d]{24}$/i.test(String(docId || ''))) {
        return res.status(400).json({ success: false, message: 'Valid physiotherapist ID is required.' })
    }
    const user = await userModel.findById(req.body.userId)
    if (!user) return res.status(404).json({ success: false, message: 'Patient account not found.' })
    user.recentlyViewedDoctors = user.recentlyViewedDoctors
        .filter((item) => item.docId !== String(docId))
        .slice(0, 19)
    user.recentlyViewedDoctors.unshift({ docId: String(docId), viewedAt: new Date() })
    await user.save()
    return res.json({ success: true })
}

export {
    normalizeAddress,
    listSavedAddresses,
    addSavedAddress,
    updateSavedAddress,
    deleteSavedAddress,
    listFamilyMembers,
    saveFamilyMember,
    deleteFamilyMember,
    recordConsent,
    exportPatientData,
    requestAccountDeletion,
    cancelAccountDeletion,
    changePassword,
    toggleFavoriteDoctor,
    recordRecentDoctor
}
