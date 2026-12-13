const PROFESSIONAL_STATUSES = [
    'Draft',
    'Pending Verification',
    'Under Review',
    'Additional Information Required',
    'Approved',
    'Rejected',
    'Suspended'
]

const verificationTransitions = {
    'Draft': ['Pending Verification'],
    'Pending Verification': ['Under Review','Additional Information Required','Approved','Rejected','Suspended'],
    'Under Review': ['Additional Information Required','Approved','Rejected','Suspended'],
    'Additional Information Required': ['Pending Verification','Under Review','Rejected','Suspended'],
    'Approved': ['Suspended','Rejected'],
    'Rejected': ['Pending Verification','Under Review','Suspended'],
    'Suspended': ['Under Review','Approved','Pending Verification']
}

const normalizeVerificationStatus = (status) => ({
    pending: 'Pending Verification',
    verified: 'Approved',
    rejected: 'Rejected',
    suspended: 'Suspended'
}[status] || status)

const canTransitionVerification = (currentStatus, nextStatus, role) =>
    role === 'admin' &&
    PROFESSIONAL_STATUSES.includes(normalizeVerificationStatus(currentStatus)) &&
    PROFESSIONAL_STATUSES.includes(normalizeVerificationStatus(nextStatus)) &&
    (verificationTransitions[normalizeVerificationStatus(currentStatus)] || []).includes(normalizeVerificationStatus(nextStatus))

const isPubliclyApproved = (doctor) => {
    const status = normalizeVerificationStatus(doctor.verificationStatus)
    return doctor.active !== false && doctor.isVerified === true && (status === 'Approved' || doctor.verificationStatus === 'verified')
}

export {
    PROFESSIONAL_STATUSES,
    verificationTransitions,
    normalizeVerificationStatus,
    canTransitionVerification,
    isPubliclyApproved
}
