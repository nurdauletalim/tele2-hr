import {pageMeta, publicPage} from '@/content/publicSite'

type Props = {params: Promise<{key: string}>}

export const dynamic = 'force-dynamic'

export async function generateMetadata({params}: Props) {
    return pageMeta('vacancies', (await params).key)
}

export default async function Page({params}: Props) {
    return publicPage('vacancies', (await params).key)
}
