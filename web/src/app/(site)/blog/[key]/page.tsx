import {publicPage,pageMeta} from '@/content/publicSite'
export const dynamic='force-dynamic'
export async function generateMetadata({params}:{params:Promise<{key:string}>}){return pageMeta('blog',(await params).key)}
export default async function Page({params}:{params:Promise<{key:string}>}){return publicPage('blog',(await params).key)}
