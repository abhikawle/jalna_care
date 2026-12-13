import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateAppointmentPrice, roundCurrency } from '../utils/appointmentPricing.js'

test('calculates clinic appointment price securely', () => {
    assert.deepEqual(calculateAppointmentPrice({
        consultationFee: 500,
        travelCharge: 999,
        additionalCharges: 100,
        consultationType: 'in-clinic'
    }), {
        consultationCharges: 500,
        travelCharges: 0,
        additionalCharges: 100,
        totalAmount: 600
    })
})

test('calculates home visit price from server provider fee', () => {
    assert.deepEqual(calculateAppointmentPrice({
        consultationFee: 500,
        homeVisitFee: 250,
        travelCharge: 100,
        additionalCharges: 50,
        consultationType: 'home-visit'
    }), {
        consultationCharges: 500,
        travelCharges: 100,
        additionalCharges: 50,
        totalAmount: 900
    })
})

test('rejects negative or non-numeric prices', () => {
    assert.throws(() => calculateAppointmentPrice({ consultationFee: -1, consultationType: 'in-clinic' }), /Invalid consultation fee/)
    assert.throws(() => calculateAppointmentPrice({ consultationFee: 500, additionalCharges: -1, consultationType: 'in-clinic' }), /Invalid appointment charge/)
})

test('rounds currency to two decimal places', () => {
    assert.equal(roundCurrency(12.345), 12.35)
})
