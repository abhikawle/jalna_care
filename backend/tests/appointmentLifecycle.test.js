import test from 'node:test'
import assert from 'node:assert/strict'
import { canTransitionAppointment, statusFromLegacyFlags } from '../utils/appointmentLifecycle.js'

test('allows the requested appointment confirmation transition', () => {
    assert.equal(canTransitionAppointment('Requested', 'Confirmed', 'doctor'), true)
})

test('rejects an invalid doctor transition', () => {
    assert.equal(canTransitionAppointment('Requested', 'In Progress', 'doctor'), false)
})

test('completed appointments cannot be changed', () => {
    assert.equal(canTransitionAppointment('Completed', 'Cancelled', 'doctor'), false)
    assert.equal(canTransitionAppointment('Completed', 'Rescheduled', 'patient'), false)
})

test('patient can cancel and reschedule active appointments', () => {
    assert.equal(canTransitionAppointment('Confirmed', 'Cancelled', 'patient'), true)
    assert.equal(canTransitionAppointment('Confirmed', 'Rescheduled', 'patient'), true)
})

test('legacy flags derive status safely', () => {
    assert.equal(statusFromLegacyFlags({ cancelled: true, isCompleted: false }), 'Cancelled')
    assert.equal(statusFromLegacyFlags({ cancelled: false, isCompleted: true }), 'Completed')
    assert.equal(statusFromLegacyFlags({ cancelled: false, isCompleted: false }), 'Confirmed')
})
