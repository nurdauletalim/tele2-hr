// Run inside the web container: requests go through the gateway with its public and staff host names.
import {request} from 'node:http'
import assert from 'node:assert/strict'
import {parseCatalog} from './src/content/catalog.ts'

const PUBLIC_PORT = 8080
const STAFF_PORT = 8081

function get(path, staff = false) {
    const port = staff ? STAFF_PORT : PUBLIC_PORT
    const host = (staff ? '127.0.0.1' : 'localhost') + ':' + port
    return new Promise((resolve, reject) => {
        const req = request({host: 'gateway', port, path, headers: {Host: host}}, res => {
            const chunks = []
            res.on('data', chunk => chunks.push(chunk))
            res.on('end', () => resolve({status: res.statusCode, body: Buffer.concat(chunks).toString()}))
            res.on('error', reject)
        })
        req.setTimeout(18000, () => req.destroy(Error('Timeout ' + path)))
        req.on('error', reject)
        req.end()
    })
}

const catalog = await get('/open/catalog')
assert.equal(catalog.status, 200, 'Java catalog')
const {jobs, last, error} = parseCatalog(JSON.parse(catalog.body))
assert.ok(last, 'No successful Sobes import')
if (error) console.warn('Используется сохранённая выгрузка.')

assert.equal((await get('/')).status, 200, 'Next home')
assert.equal((await get('/login', true)).status, 200, 'Team login')
assert.equal((await get('/private/applications', true)).status, 401, 'Anonymous staff access')
for (const route of ['/private/applications', '/api/users', '/desk', '/admin']) {
    assert.equal((await get(route)).status, 404, route)
}

if (jobs.length) {
    const vacancy = await get('/vacancies/' + jobs[0].id)
    assert.equal(vacancy.status, 200)
    assert.match(vacancy.body, /<script[^>]+application\/ld\+json[^>]*>[^<]*JobPosting/)
    assert.ok(vacancy.body.includes('http://localhost:8080/vacancies/' + jobs[0].id))
}

console.log('OK · Next.js · Java · кабинет · публичный доступ · вакансий в каталоге ' + jobs.length)
