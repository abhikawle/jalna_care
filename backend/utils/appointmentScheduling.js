const parseTimeMinutes = (time) => {
    if (typeof time !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) {
        throw new Error('Invalid appointment time.')
    }
    const [hours, minutes] = time.split(':').map(Number)
    return hours * 60 + minutes
}

const doAppointmentRangesOverlap = (firstStart, firstDuration, secondStart, secondDuration) => {
    const firstStartMinutes = parseTimeMinutes(firstStart)
    const secondStartMinutes = parseTimeMinutes(secondStart)
    const firstEnd = firstStartMinutes + Number(firstDuration)
    const secondEnd = secondStartMinutes + Number(secondDuration)
    return firstStartMinutes < secondEnd && secondStartMinutes < firstEnd
}

export {
    parseTimeMinutes,
    doAppointmentRangesOverlap
}
