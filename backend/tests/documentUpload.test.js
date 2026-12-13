import test from 'node:test'
import assert from 'node:assert/strict'
import { validateDocumentSignature } from '../middleware/documentUpload.js'

test('accepts matching PDF signatures', () => {
    assert.equal(validateDocumentSignature(Buffer.from('%PDF-1.7'), 'application/pdf'), true)
})

test('rejects mismatched PDF content', () => {
    assert.equal(validateDocumentSignature(Buffer.from('<html>fake</html>'), 'application/pdf'), false)
})

test('accepts PNG signatures', () => {
    assert.equal(validateDocumentSignature(Buffer.from([137,80,78,71,13,10,26,10,0]), 'image/png'), true)
})
