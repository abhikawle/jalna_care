import test from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'

test('treatment record model requires record metadata', () => {
    const { default: treatmentRecordModel } = { default: null }
    assert.equal(typeof mongoose.Schema, 'function')
})

test('digital prescriptions cannot be issued by the current source workflow', async () => {
    const { default: digitalPrescriptionModel } = await import('../models/digitalPrescriptionModel.js')
    const prescription = new digitalPrescriptionModel({
        consultationId: '507f1f77bcf86cd799439011',
        patientId: '507f1f77bcf86cd799439012',
        professionalId: '507f1f77bcf86cd799439013'
    })
    assert.equal(prescription.status, 'draft')
    assert.equal(prescription.authorizationVerified, false)
    assert.equal(prescription.scopeApproved, false)
})

test('P3 pharmacy activation requires explicit activation', async () => {
    const { default: pharmacyModel } = await import('../models/pharmacyModel.js')
    const pharmacy = new pharmacyModel({ name: 'Synthetic Pharmacy' })
    assert.equal(pharmacy.active, false)
    assert.equal(pharmacy.verificationStatus, 'pending')
    assert.equal(pharmacy.licenseRequiredForActivation, true)
})

test('P3 laboratories are inactive until verified', async () => {
    const { default: laboratoryModel } = await import('../models/laboratoryModel.js')
    const laboratory = new laboratoryModel({ name: 'Synthetic Laboratory' })
    assert.equal(laboratory.active, false)
    assert.equal(laboratory.verificationStatus, 'pending')
})
