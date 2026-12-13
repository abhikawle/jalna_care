const APPOINTMENT_STATUSES = [
    'Requested',
    'Confirmed',
    'On the Way',
    'Arrived',
    'In Progress',
    'Completed',
    'Rejected',
    'Cancelled',
    'Rescheduled',
    'No-show',
    'Expired'
]

const allowedTransitions = {
    Requested: {
        admin: ['Confirmed', 'Rejected', 'Cancelled', 'Expired'],
        doctor: ['Confirmed', 'Rejected', 'Cancelled', 'Expired'],
        patient: ['Cancelled', 'Rescheduled']
    },
    Confirmed: {
        admin: ['On the Way', 'Cancelled', 'Rejected', 'Rescheduled', 'No-show', 'Expired'],
        doctor: ['On the Way', 'Cancelled', 'Rejected', 'Rescheduled', 'No-show', 'Expired'],
        patient: ['Cancelled', 'Rescheduled']
    },
    'On the Way': {
        admin: ['Arrived', 'Cancelled', 'Rescheduled', 'No-show', 'Expired'],
        doctor: ['Arrived', 'Cancelled', 'Rescheduled', 'No-show', 'Expired']
    },
    Arrived: {
        admin: ['In Progress', 'Cancelled', 'Rescheduled', 'No-show', 'Expired'],
        doctor: ['In Progress', 'Cancelled', 'Rescheduled', 'No-show', 'Expired']
    },
    'In Progress': {
        admin: ['Completed', 'Cancelled', 'Expired'],
        doctor: ['Completed', 'Cancelled', 'Expired']
    },
    Completed: {
        admin: [],
        doctor: [],
        patient: []
    },
    Rejected: { admin: [], doctor: [], patient: [] },
    Cancelled: { admin: [], doctor: [], patient: [] },
    Rescheduled: { admin: [], doctor: [], patient: [] },
    'No-show': { admin: [], doctor: [], patient: [] },
    Expired: { admin: [], doctor: [], patient: [] }
}

const canTransitionAppointment = (currentStatus, nextStatus, role) =>
    APPOINTMENT_STATUSES.includes(currentStatus) &&
    APPOINTMENT_STATUSES.includes(nextStatus) &&
    (allowedTransitions[currentStatus]?.[role] || []).includes(nextStatus)

const statusFromLegacyFlags = (appointment) => {
    if (appointment.status && APPOINTMENT_STATUSES.includes(appointment.status)) return appointment.status
    if (appointment.cancelled) return 'Cancelled'
    if (appointment.isCompleted) return 'Completed'
    return 'Confirmed'
}

export {
    APPOINTMENT_STATUSES,
    allowedTransitions,
    canTransitionAppointment,
    statusFromLegacyFlags
}
