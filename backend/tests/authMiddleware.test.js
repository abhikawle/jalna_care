import test from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'
import authUser from '../middleware/authUser.js'
import authDoctor from '../middleware/authDoctor.js'
import authAdmin from '../middleware/authAdmin.js'

process.env.JWT_SECRET = 'audit-test-secret'
process.env.ADMIN_EMAIL = 'admin@jalnacare.test'

const createResponse = () => ({
    statusCode: 200,
    body: null,
    status(code) {
        this.statusCode = code
        return this
    },
    json(body) {
        this.body = body
        return this
    }
})

test('patient middleware rejects doctor and missing role tokens', () => {
    const response = createResponse()
    let nextCalled = false
    const req = { headers: { token: jwt.sign({ id: '123', role: 'doctor' }, process.env.JWT_SECRET) }, body: {} }

    authUser(req, response, () => { nextCalled = true })

    assert.equal(nextCalled, false)
    assert.equal(response.statusCode, 403)
})

test('patient middleware accepts patient role token', () => {
    const response = createResponse()
    let nextCalled = false
    const req = { headers: { token: jwt.sign({ id: '123', role: 'patient' }, process.env.JWT_SECRET) }, body: {} }

    authUser(req, response, () => { nextCalled = true })

    assert.equal(nextCalled, true)
    assert.equal(req.body.userId, '123')
})

test('doctor middleware rejects patient role token', () => {
    const response = createResponse()
    let nextCalled = false
    const req = { headers: { dtoken: jwt.sign({ id: '123', role: 'patient' }, process.env.JWT_SECRET) }, body: {} }

    authDoctor(req, response, () => { nextCalled = true })

    assert.equal(nextCalled, false)
    assert.equal(response.statusCode, 403)
})

test('admin middleware rejects non-admin role', () => {
    const response = createResponse()
    let nextCalled = false
    const req = {
        headers: {
            atoken: jwt.sign({ role: 'patient', email: process.env.ADMIN_EMAIL }, process.env.JWT_SECRET)
        }
    }

    authAdmin(req, response, () => { nextCalled = true })

    assert.equal(nextCalled, false)
    assert.equal(response.statusCode, 403)
})
