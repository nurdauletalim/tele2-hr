import {getPayload, type Payload} from 'payload'
import config from './payload.config'
import fs from 'node:fs'
import path from 'node:path'

const EDITORIAL_AUTHOR = {
    name: 'Редакция Tele2 Space',
    position: 'Команда Tele2',
    bio: 'Рассказываем о профессиях и людях Tele2.',
}

const DEMO_TEAM = [
    {email: 'dana@space.test', roles: ['recruiter', 'editor']},
    {email: 'art@space.test', roles: ['editor']},
    {email: 'hr@space.test', roles: ['recruiter']},
] as const

const readJson = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'))

async function seedSuperAdmin(payload: Payload) {
    const {totalDocs} = await payload.count({collection: 'users'})
    if (totalDocs) return
    await payload.create({
        collection: 'users',
        data: {email: 'admin@space.test', password: process.env.FIRST_PASSWORD!, roles: ['super-admin']},
    })
}

async function seedDemoTeam(payload: Payload, marker: string) {
    const password = process.env.DEMO_STAFF_PASSWORD
    if (!password || fs.existsSync(marker)) return
    for (const {email, roles} of DEMO_TEAM) {
        const {totalDocs} = await payload.count({collection: 'users', where: {email: {equals: email}}})
        if (!totalDocs) await payload.create({collection: 'users', data: {email, roles: [...roles], password}})
    }
    fs.writeFileSync(marker, 'ok')
}

async function seedEditorialAuthor(payload: Payload) {
    const {totalDocs} = await payload.count({collection: 'authors', where: {name: {equals: EDITORIAL_AUTHOR.name}}})
    if (!totalDocs) await payload.create({collection: 'authors', data: EDITORIAL_AUTHOR})
}

async function seedSampleStory(payload: Payload, story: any) {
    if ((await payload.count({collection: 'posts'})).totalDocs) return
    const {id, author, position, bio, status, ...post} = story
    const image = await payload.create({
        collection: 'media',
        data: {alt: 'Карьерные истории'},
        filePath: path.resolve('public/story.webp'),
    })
    const storyAuthor = await payload.create({
        collection: 'authors',
        data: {name: author, position, bio, photo: image.id},
    })
    await payload.create({
        collection: 'posts',
        data: {
            ...post,
            author: storyAuthor.id,
            date: '2026-12-14T06:00:00.000Z',
            cover: image.id,
            _status: 'published',
        },
    })
}

async function seedContent(payload: Payload, marker: string, home: any, story: any) {
    if (fs.existsSync(marker)) return
    const current = await payload.findGlobal({slug: 'home'})
    if (!current?.title) await payload.updateGlobal({slug: 'home', data: {...home, _status: 'published'}})
    await seedSampleStory(payload, story)
    fs.writeFileSync(marker, 'ok')
}

async function main() {
    const home = readJson('src/content/home.json')
    const story = readJson('src/content/story.json')
    const payload = await getPayload({config})
    if (process.env.LOCAL_BOOTSTRAP !== 'yes') throw Error('Local Compose only')

    // Runs on every container start; marker files keep one-off steps from repeating.
    const markers = process.env.BOOTSTRAP_DIR || '.local-bootstrap'

    await seedSuperAdmin(payload)
    fs.mkdirSync(markers, {recursive: true})
    await seedDemoTeam(payload, path.join(markers, 'demo-team-v1'))
    await seedEditorialAuthor(payload)
    await seedContent(payload, path.join(markers, 'seeded'), home, story)
    await payload.destroy()
}

await main().catch(error => {
    console.error(error)
    process.exit(1)
})
