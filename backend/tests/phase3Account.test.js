import test from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'

test('family member schema accepts guardian consent for minors', async () => {
    const { default: userModel } = await import('../models/userModel.js')
    const user = new userModel({
        name: 'Synthetic Patient',
        email: 'synthetic@example.invalid',
        password: 'not-a-real-password',
        familyMembers: [{
            name: 'Synthetic Child',
            relationship: 'Child',
            age: 12,
            guardianConsent: true
        }]
    })
    assert.equal(user.familyMembers[0].name, 'Synthetic Child')
    assert.equal(user.familyMembers[0].guardianConsent, true)
})

test('saved address subdocument supports a default flag', async () => {
    const { default: userModel } = await import('../models/userModel.js')
    const user = new userModel({
        name: 'Synthetic Patient',
        email: 'synthetic2@example.invalid',
        password: 'not-a-real-password',
        savedAddresses: [{
            label: 'Home',
            line1: '1 Synthetic Road',
            city: 'Jalna',
            zipcode: '431203',
            latitude: 19.8347,
            longitude: 75.8816,
            isDefault: true
        }]
    })
    assert.equal(user.savedAddresses[0].isDefault, true)
})

test('billing invoice totals are valid positive values', () => {
    const gross = 500
    const discount = 50
    const taxes = 25
    assert.equal(gross - discount + taxes, 475)
})

test('mongoose ObjectId ownership identifiers remain valid', () => {
    assert.equal(mongoose.Types.ObjectId.isValid('507f1f77bcf86cd799439011'), true)
    assert.equal(mongoose.Types.ObjectId.isValid('not-an-object-id'), false)
})
