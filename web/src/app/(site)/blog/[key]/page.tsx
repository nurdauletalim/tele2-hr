import {pageMeta, publicPage} from '@/content/publicSite'

type Props = {params: Promise<{key: string}>}

export const dynamic = 'force-dynamic'

export async function generateMetadata({params}: Props) {
    return pageMeta('blog', (await params).key)
}

export default async function Page({params}: Props) {
    return publicPage('blog', (await params).key)
}
