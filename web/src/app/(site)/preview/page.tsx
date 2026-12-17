import {notFound} from 'next/navigation'
import {content,authorized} from '@/content/read'
import {Portal} from '@/components/Portal'
export const dynamic='force-dynamic'
export default async function Page({searchParams}:{searchParams:Promise<{post?:string}>}){
 const u=await authorized()
 if(!u.roles?.some((r:string)=>['super-admin','editor'].includes(r)))notFound()
 const id=Number((await searchParams).post)
 return <><div className="previewLabel">Предпросмотр сохранённой версии</div><Portal initial={await content(true,id)}/></>
}
