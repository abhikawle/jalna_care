import test from 'node:test'
import assert from 'node:assert/strict'

test('backend server module loads and /health responds without database configuration', async () => {
    process.env.VERCEL = '1'
    delete process.env.MONGODB_URI
    delete process.env.MONGO_URI

    const { default: app } = await import('../server.js')
    const server = app.listen(0)

    await new Promise((resolve) => server.once('listening', resolve))
    const port = server.address().port
    const response = await fetch(`http://127.0.0.1:${port}/health`)
    const body = await response.json()

    await new Promise((resolve) => server.close(resolve))

    assert.equal(response.status, 503)
    assert.equal(body.success, false)
    assert.equal(body.database, 'not-ready')
})
