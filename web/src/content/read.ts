import {seoFields} from './seo'
import {getPayload} from 'payload'
import config from '@payload-config'
import homeDefaults from './home.json'
import {headers} from 'next/headers'
import {redirect} from 'next/navigation'

type Payload = Awaited<ReturnType<typeof getPayload>>

export async function authorized() {
    const payload = await getPayload({config})
    const {user} = await payload.auth({headers: await headers()})
    if (!user) redirect('/login')
    return user
}

function mediaURL(file: any) {
    return file?.filename ? '/api/media/file/' + encodeURIComponent(file.filename) : ''
}

async function loadPosts(payload: Payload, preview: boolean, target?: number) {
    const published = await payload.find({
        collection: 'posts',
        draft: false,
        overrideAccess: true,
        where: {_status: {equals: 'published'}},
        pagination: false,
        depth: 2,
        sort: '-date'
    })
    const posts: any[] = published.docs.filter(post => !post.hiddenFromSite && (!target || Number(post.id) !== target))
    if (preview && target) {
        posts.unshift(await payload.findByID({collection: 'posts', id: target, draft: true, depth: 2}))
    }
    return posts
}

export async function content(preview = false, target?: number) {
    const payload = await getPayload({config})
    const home: any = await payload.findGlobal({
        slug: 'home',
        depth: 1,
        draft: preview && !target,
        overrideAccess: true
    })
    const docs = await loadPosts(payload, preview, target)

    const authors = new Map()
    const posts = docs.filter(post => post.author?.id && post.slug && post.title).map(post => {
        const author = post.author
        const authorId = String(author.id)
        authors.set(authorId, {
            id: authorId,
            name: author.name,
            position: author.position,
            bio: author.bio,
            photo: mediaURL(author.photo)
        })
        return {
            id: String(post.id),
            title: post.title,
            body: post.body || '',
            slug: post.slug,
            date: post.date,
            author: author.name,
            authorId,
            cover: mediaURL(post.cover),
            document: mediaURL(post.document),
            tags: post.tags || '',
            intro: post.intro || '',
            category: post.category || '',
            ...seoFields(post)
        }
    })

    const textFields = [...Object.keys(homeDefaults), 'jobsTitle', 'jobsSeo', 'blogTitle', 'blogSeo']
    const homeText = Object.fromEntries(
        textFields.filter(key => typeof home[key] === 'string').map(key => [key, home[key]])
    )
    const jobMeta = await payload.find({collection: 'job-seo', overrideAccess: true, pagination: false, depth: 0})
    const jobSEO = Object.fromEntries(jobMeta.docs.map(doc => [doc.job, seoFields(doc)]))
    return {
        jobSEO,
        posts,
        authors: [...authors.values()],
        home: {...homeDefaults, ...homeText, hero: mediaURL(home.hero)}
    }
}
