import type {MetadataRoute} from 'next'
import {published,catalog,base} from '@/content/publicSite'
export const dynamic='force-dynamic'
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const [data,jobs]=await Promise.all([published(),catalog()])
 return ['/','/vacancies','/blog','/about',...jobs.map(j=>'/vacancies/'+j.id),...data.posts.map(p=>'/blog/'+p.slug)].map(path=>({url:base+path}))
}
