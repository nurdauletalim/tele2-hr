import {cache} from 'react'
import {benefitsHTML, companyHTML} from './layout'
import copy from './copy.json'
import {parseCatalog, type Catalog} from './catalog'
import {notFound} from 'next/navigation'
import type {Metadata} from 'next'
import {Portal} from '@/components/Portal'
import {content} from './read'
import {searchMeta} from './seo'

export const base = new URL(process.env.PUBLIC_SITE_URL || 'http://localhost:8080').origin
const indexable = process.env.INDEX_SITE === 'yes' && base.startsWith('https://') &&
    process.env.LOCAL_BOOTSTRAP !== 'yes'

export const published = cache(() => content())

export const feed = cache(async (): Promise<Catalog | null> => {
    try {
        const origin = process.env.CATALOG_ORIGIN || 'http://api:8080'
        const response = await fetch(origin + '/open/catalog', {cache: 'no-store', signal: AbortSignal.timeout(4500)})
        if (!response.ok) throw Error('Catalog unavailable')
        return parseCatalog(await response.json())
    } catch {
        console.warn('catalog_unavailable')
        return null
    }
})

export const catalog = async () => (await feed())?.jobs ?? []

function sectionMeta(section: string, home: any) {
    switch (section) {
        case 'about':
            return {title: 'О компании | Tele2 Space', description: copy.about.split('. ')[0] + '.'}
        case 'vacancies':
            return {title: home.jobsTitle || 'Вакансии | Tele2 Space', description: home.jobsSeo || home.seo}
        case 'blog':
            return {title: home.blogTitle || 'Блог | Tele2 Space', description: home.blogSeo || home.seo}
        default:
            return {title: home.seoTitle, description: home.seo}
    }
}

const resolvePage = cache(async (section: string, key: string) => {
    const [data, snapshot] = await Promise.all([published(), feed()])
    const isJob = section === 'vacancies'
    const list: any[] = isJob ? snapshot?.jobs ?? [] : data.posts
    const entry = key ? list.find(item => (isJob ? item.id : item.slug) === key) : null
    // While the catalog is unavailable an unknown vacancy may still exist, so it is not reported as missing.
    if (key && !entry && (!isJob || snapshot?.last)) notFound()
    const meta = entry
        ? searchMeta(isJob ? 'job' : 'post', entry, isJob ? entry.meta || data.jobSEO[key] : entry)
        : sectionMeta(section, data.home)
    const path = '/' + section + (key ? '/' + key : '')
    return {data: {...data, catalog: snapshot}, entry, list, url: base + path, meta}
})

export async function pageMeta(section: string, key = ''): Promise<Metadata> {
    const {meta, url, entry, data} = await resolvePage(section, key)
    const catalogReady = section !== 'vacancies' || !!data.catalog?.last
    return {
        ...meta,
        alternates: {canonical: url},
        robots: {index: indexable && catalogReady, follow: indexable},
        openGraph: {
            ...meta,
            url,
            siteName: 'Tele2 Space',
            type: section === 'blog' && entry ? 'article' : 'website',
            ...(entry?.cover ? {images: [new URL(entry.cover, base).href]} : {})
        }
    }
}

function jobPosting(job: any) {
    return {
        '@type': 'JobPosting',
        title: job.title,
        description: [job.body, job.skills, job.conditions, job.salary].filter(Boolean).join('\n'),
        datePosted: job.date || undefined,
        hiringOrganization: {'@type': 'Organization', name: 'Tele2/ALTEL Казахстан'},
        jobLocation: {
            '@type': 'Place',
            address: {'@type': 'PostalAddress', addressLocality: job.city, addressCountry: 'KZ'}
        }
    }
}

function blogPosting(post: any) {
    return {
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.intro,
        datePublished: post.date,
        author: {'@type': 'Person', name: post.author},
        image: post.cover ? new URL(post.cover, base).href : undefined
    }
}

function jobDetails(job: any) {
    return <>
        <p>{[job.city, job.exp, job.salary].filter(Boolean).join(' · ')}</p>
        {job.body && <><h2>Описание вакансии</h2><p>{job.body}</p></>}
        {job.skills && <><h2>Какие навыки важны</h2><p>{job.skills}</p></>}
        {job.conditions && <><h2>Условия</h2><p>{job.conditions}</p></>}
        {job.url && <a className="btn soft" href={job.url} target="_blank" rel="noopener noreferrer">
            Откликнуться на Sobes <span aria-hidden="true">↗</span>
        </a>}
    </>
}

function postDetails(post: any) {
    return <>
        <p>{post.author}</p>
        <p>{post.intro}</p>
        {post.body.split(/\n+/).map((line: string, index: number) =>
            line.startsWith('## ') ? <h2 key={index}>{line.slice(3)}</h2> : <p key={index}>{line}</p>)}
    </>
}

function aboutHTML(home: any) {
    return companyHTML(home, copy).replaceAll('href="#jobs"', 'href="/vacancies"')
}

function listing(section: string, home: any, list: any[]) {
    const isJob = section === 'vacancies'
    return <>
        <h1>{isJob ? 'Вакансии' : section ? 'Блог Tele2 Space' : home.title}</h1>
        {!section && <>
            <p>{home.subtitle}</p>
            <h2>Территория возможностей</h2>
            <p>{home.evp}</p>
            <section>
                <h2>Что мы предлагаем</h2>
                <div dangerouslySetInnerHTML={{__html: benefitsHTML(home.benefits)}} />
            </section>
            {list.length > 0 && <h2>Блог Tele2 Space</h2>}
        </>}
        {list.map(item =>
            <article key={item.id}>
                <h2><a href={isJob ? '/vacancies/' + item.id : '/blog/' + item.slug}>{item.title}</a></h2>
                <p>{isJob ? item.body : item.intro}</p>
            </article>)}
    </>
}

// Crawlers and no-JS visitors get this markup; the portal replaces it once the client mounts.
export async function publicPage(section: string, key = '') {
    const {data, entry, list, url} = await resolvePage(section, key)
    const isJob = section === 'vacancies'
    const schema = entry
        ? {'@context': 'https://schema.org', url, ...(isJob ? jobPosting(entry) : blogPosting(entry))}
        : null
    // Escaping "<" keeps CMS text from closing the inline script.
    const schemaJSON = JSON.stringify(schema).replace(/</g, '\\u003c')
    return <>
        {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: schemaJSON}} />}
        <Portal initial={data}>
            {section === 'about' ? <main dangerouslySetInnerHTML={{__html: aboutHTML(data.home)}} /> :
                <main className="wrap inner narrow">
                    <nav><a href="/">Tele2 Space</a> · <a href="/vacancies">Вакансии</a> · <a href="/about">О компании</a> · <a href="/blog">Блог</a></nav>
                    {isJob && !data.catalog?.last &&
                        <p role="status">Каталог временно недоступен. Попробуй обновить страницу.</p>}
                    {entry
                        ? <article><h1>{entry.title}</h1>{isJob ? jobDetails(entry) : postDetails(entry)}</article>
                        : listing(section, data.home, list)}
                </main>}
        </Portal>
    </>
}
