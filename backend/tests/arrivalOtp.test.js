import test from 'node:test'
import assert from 'node:assert/strict'
import { generateArrivalOtp, hashArrivalOtp } from '../utils/arrivalOtp.js'

test('generates a 6-digit arrival OTP', () => {
    assert.match(generateArrivalOtp(), /^\d{6}$/)
})

test('arrival OTP hash is deterministic and appointment-specific', () => {
    assert.equal(hashArrivalOtp('appointment-1', '123456'), hashArrivalOtp('appointment-1', '123456'))
    assert.notEqual(hashArrivalOtp('appointment-1', '123456'), hashArrivalOtp('appointment-2', '123456'))
})
