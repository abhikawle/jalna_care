import test from 'node:test'
import assert from 'node:assert/strict'
import { parseTimeMinutes, doAppointmentRangesOverlap } from '../utils/appointmentScheduling.js'

test('parses 24-hour appointment times', () => {
    assert.equal(parseTimeMinutes('09:30'), 570)
    assert.equal(parseTimeMinutes('23:59'), 1439)
})

test('rejects malformed appointment times', () => {
    assert.throws(() => parseTimeMinutes('25:00'), /Invalid appointment time/)
})

test('detects overlapping appointment ranges', () => {
    assert.equal(doAppointmentRangesOverlap('09:30', 60, '10:00', 30), true)
    assert.equal(doAppointmentRangesOverlap('09:30', 30, '10:00', 30), false)
})
