const SUPPORT_STATUSES = ['Open','Under Review','In Progress','Resolved','Closed']

const allowedSupportTransitions = {
    Open: ['Under Review','In Progress','Resolved','Closed'],
    'Under Review': ['In Progress','Resolved','Closed'],
    'In Progress': ['Resolved','Closed'],
    Resolved: ['Closed','In Progress'],
    Closed: []
}

const canTransitionSupportTicket = (currentStatus, nextStatus) =>
    SUPPORT_STATUSES.includes(currentStatus) &&
    SUPPORT_STATUSES.includes(nextStatus) &&
    (allowedSupportTransitions[currentStatus] || []).includes(nextStatus)

export { SUPPORT_STATUSES, allowedSupportTransitions, canTransitionSupportTicket }
