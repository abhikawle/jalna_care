import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeAddress } from '../controllers/patientManagementController.js'
import { canTransitionSupportTicket } from '../utils/supportLifecycle.js'

test('normalizes saved address labels and coordinates', () => {
    assert.deepEqual(normalizeAddress({ label: 'Home', line1: ' 1 Main Road ', city: ' Jalna ', zipcode: '431203', latitude: '19.83', longitude: '75.88' }), {
        label: 'Home',
        line1: '1 Main Road',
        line2: '',
        city: 'Jalna',
        state: 'Maharashtra',
        taluka: '',
        village: '',
        zipcode: '431203',
        landmark: '',
        latitude: 19.83,
        longitude: 75.88,
        isDefault: false
    })
})

test('falls back to Other for invalid saved address labels', () => {
    assert.equal(normalizeAddress({ label: 'Unexpected' }).label, 'Other')
})

test('supports the controlled support ticket lifecycle', () => {
    assert.equal(canTransitionSupportTicket('Open', 'Under Review'), true)
    assert.equal(canTransitionSupportTicket('Open', 'Closed'), true)
    assert.equal(canTransitionSupportTicket('Closed', 'Open'), false)
})
