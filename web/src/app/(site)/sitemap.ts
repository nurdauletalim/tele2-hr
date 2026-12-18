import type {MetadataRoute} from 'next'
import {base, catalog, published} from '@/content/publicSite'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [data, jobs] = await Promise.all([published(), catalog()])
    const paths = [
        '/', '/vacancies', '/blog', '/about',
        ...jobs.map(job => '/vacancies/' + job.id),
        ...data.posts.map(post => '/blog/' + post.slug)
    ]
    return paths.map(path => ({url: base + path}))
}
