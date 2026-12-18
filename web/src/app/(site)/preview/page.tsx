import {notFound} from 'next/navigation'
import {authorized, content} from '@/content/read'
import {Portal} from '@/components/Portal'

const PREVIEW_ROLES = ['super-admin', 'editor']

export const dynamic = 'force-dynamic'

export default async function Page({searchParams}: {searchParams: Promise<{post?: string}>}) {
    const user = await authorized()
    if (!user.roles?.some((role: string) => PREVIEW_ROLES.includes(role))) notFound()
    const postId = Number((await searchParams).post)
    return <>
        <div className="previewLabel">Предпросмотр сохранённой версии</div>
        <Portal initial={await content(true, postId)} />
    </>
}
