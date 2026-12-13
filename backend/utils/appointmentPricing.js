const roundCurrency = (amount) => Math.round((Number(amount) + Number.EPSILON) * 100) / 100

const calculateAppointmentPrice = ({ consultationFee, homeVisitFee = 0, travelCharge = 0, additionalCharges = 0, consultationType }) => {
    const consultation = Number(consultationFee)
    if (!Number.isFinite(consultation) || consultation < 0) {
        throw new Error('Invalid consultation fee.')
    }

    const feeHomeVisit = consultationType === 'home-visit' ? Number(homeVisitFee) : 0
    const travel = consultationType === 'home-visit' ? Number(travelCharge) : 0
    const additional = Number(additionalCharges)
    if (![feeHomeVisit, travel, additional].every((value) => Number.isFinite(value) && value >= 0)) {
        throw new Error('Invalid appointment charge.')
    }

    return {
        consultationCharges: roundCurrency(consultation),
        travelCharges: roundCurrency(travel),
        additionalCharges: roundCurrency(additional),
        totalAmount: roundCurrency(consultation + feeHomeVisit + travel + additional)
    }
}

export {
    roundCurrency,
    calculateAppointmentPrice
}
