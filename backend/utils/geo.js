const EARTH_RADIUS_METERS = 6371000

const toRadians = (degrees) => degrees * Math.PI / 180

const isValidCoordinates = (latitude, longitude) =>
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude)) &&
    Number(latitude) >= -90 &&
    Number(latitude) <= 90 &&
    Number(longitude) >= -180 &&
    Number(longitude) <= 180

const haversineDistanceMeters = (fromLatitude, fromLongitude, toLatitude, toLongitude) => {
    if (!isValidCoordinates(fromLatitude, fromLongitude) || !isValidCoordinates(toLatitude, toLongitude)) {
        throw new Error('Valid latitude and longitude values are required.')
    }

    const lat1 = toRadians(Number(fromLatitude))
    const lat2 = toRadians(Number(toLatitude))
    const latitudeDelta = lat2 - lat1
    const longitudeDelta = toRadians(Number(toLongitude) - Number(fromLongitude))
    const a = Math.sin(latitudeDelta / 2) ** 2 +
        Math.cos(lat1) * Math.cos(lat2) * Math.sin(longitudeDelta / 2) ** 2
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return EARTH_RADIUS_METERS * c
}

const isAddressInsideProviderRadius = (patientLatitude, patientLongitude, providerLatitude, providerLongitude, radiusMeters) => {
    if (!isValidCoordinates(patientLatitude, patientLongitude) || !isValidCoordinates(providerLatitude, providerLongitude)) {
        return false
    }
    const radius = Number(radiusMeters)
    return Number.isFinite(radius) && radius > 0 &&
        haversineDistanceMeters(patientLatitude, patientLongitude, providerLatitude, providerLongitude) <= radius
}

export {
    EARTH_RADIUS_METERS,
    isValidCoordinates,
    haversineDistanceMeters,
    isAddressInsideProviderRadius
}
