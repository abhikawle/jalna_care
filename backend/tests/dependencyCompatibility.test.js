import test from 'node:test'
import assert from 'node:assert/strict'
import bcrypt from 'bcrypt'
import multer from 'multer'
import nodemailer from 'nodemailer'

test('bcrypt 6 hashes and compares passwords', async () => {
    const password = 'Synthetic-Password-123!'
    const hash = await bcrypt.hash(password, 4)
    assert.equal(await bcrypt.compare(password, hash), true)
    assert.equal(await bcrypt.compare('wrong-password', hash), false)
})

test('Multer 2 memory storage remains available', () => {
    const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 1024 } })
    assert.equal(typeof upload.single, 'function')
    assert.equal(typeof upload.array, 'function')
})

test('Nodemailer 10 creates a transport with SMTP options', () => {
    const transporter = nodemailer.createTransport({
        host: 'smtp.example.invalid',
        port: 465,
        secure: true
    })
    assert.equal(typeof transporter.sendMail, 'function')
})
