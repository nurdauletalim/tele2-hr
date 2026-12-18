import {pageMeta, publicPage} from '@/content/publicSite'

export const dynamic = 'force-dynamic'

export async function generateMetadata() {
    return pageMeta('about')
}

export default async function Page() {
    return publicPage('about')
}
