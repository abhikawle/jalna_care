import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeVerificationStatus, canTransitionVerification, isPubliclyApproved } from '../utils/professionalVerification.js'

test('normalizes legacy verification statuses', () => {
    assert.equal(normalizeVerificationStatus('pending'), 'Pending Verification')
    assert.equal(normalizeVerificationStatus('verified'), 'Approved')
    assert.equal(normalizeVerificationStatus('rejected'), 'Rejected')
})

test('only admins can transition verification states', () => {
    assert.equal(canTransitionVerification('Pending Verification', 'Under Review', 'admin'), true)
    assert.equal(canTransitionVerification('Pending Verification', 'Under Review', 'doctor'), false)
})

test('approved and active doctors are publicly approved', () => {
    assert.equal(isPubliclyApproved({ verificationStatus: 'Approved', isVerified: true, active: true }), true)
    assert.equal(isPubliclyApproved({ verificationStatus: 'Approved', isVerified: true, active: false }), false)
    assert.equal(isPubliclyApproved({ verificationStatus: 'Pending Verification', isVerified: false, active: true }), false)
})
