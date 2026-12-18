import {pageMeta, publicPage} from '@/content/publicSite'

export const dynamic = 'force-dynamic'

export async function generateMetadata() {
    return pageMeta('vacancies')
}

export default async function Page() {
    return publicPage('vacancies')
}
