import test from 'node:test'
import assert from 'node:assert/strict'
import { haversineDistanceMeters, isValidCoordinates, isAddressInsideProviderRadius } from '../utils/geo.js'

test('accepts valid coordinates', () => {
    assert.equal(isValidCoordinates(19.8347, 75.8816), true)
    assert.equal(isValidCoordinates(91, 75), false)
})

test('calculates same-point distance as zero', () => {
    assert.equal(haversineDistanceMeters(19.8347, 75.8816, 19.8347, 75.8816), 0)
})

test('validates provider radius with haversine distance', () => {
    assert.equal(isAddressInsideProviderRadius(19.8347, 75.8816, 19.8347, 75.8816, 15000), true)
    assert.equal(isAddressInsideProviderRadius(20.8347, 75.8816, 19.8347, 75.8816, 15000), false)
})

test('rejects invalid patient or provider coordinates', () => {
    assert.equal(isAddressInsideProviderRadius(undefined, 75.8816, 19.8347, 75.8816, 15000), false)
})
