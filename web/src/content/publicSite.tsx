import {cache} from 'react'
import {benefitsHTML,companyHTML} from './layout'
import copy from './copy.json'
import {parseCatalog,type Catalog} from './catalog'
import {notFound} from 'next/navigation'
import type {Metadata} from 'next'
import {Portal} from '@/components/Portal'
import {content} from './read'
import {searchMeta} from './seo'

export const base=new URL(process.env.PUBLIC_SITE_URL||'http://localhost:8080').origin
const index=process.env.INDEX_SITE==='yes'&&base.startsWith('https://')&&process.env.LOCAL_BOOTSTRAP!=='yes'
export const published=cache(()=>content())
export const feed=cache(async():Promise<Catalog|null>=>{
 try{
 const response=await fetch((process.env.CATALOG_ORIGIN||'http://api:8080')+'/open/catalog',{cache:'no-store',signal:AbortSignal.timeout(4500)})
 if(!response.ok)throw Error('Catalog unavailable')
 return parseCatalog(await response.json())
 }catch{
  console.warn('catalog_unavailable')
  return null
 }
})
export const catalog=async()=> (await feed())?.jobs??[]

const resolvePage=cache(async(section:string,key:string)=>{
 const [data,snapshot]=await Promise.all([published(),feed()])
 const home:any=data.home
 const jobs=snapshot?.jobs??[]
 const list:any[]=section==='vacancies'?jobs:data.posts
 const entry=key?list.find(e=>(section==='vacancies'?e.id:e.slug)===key):null
 if(key&&!entry&&(section!=='vacancies'||snapshot?.last))notFound()
 const path='/'+section+(key?'/'+key:'')
 const meta=entry?searchMeta(section==='vacancies'?'job':'post',entry,section==='vacancies'?entry.meta||data.jobSEO[key]:entry)
  :section==='about'?{title:'О компании | Tele2 Space',description:copy.about.split('. ')[0]+'.'}
  :section==='vacancies'?{title:home.jobsTitle||'Вакансии | Tele2 Space',description:home.jobsSeo||home.seo}
  :section==='blog'?{title:home.blogTitle||'Блог | Tele2 Space',description:home.blogSeo||home.seo}
  :{title:home.seoTitle,description:home.seo}
 return {data:{...data,catalog:snapshot},entry,list,url:base+path,meta}
})
export async function pageMeta(section:string,key=''):Promise<Metadata>{
 const {meta,url,entry,data}=await resolvePage(section,key)
 return {...meta,alternates:{canonical:url},robots:{index:index&&(section!=='vacancies'||!!data.catalog?.last),follow:index},
  openGraph:{...meta,url,siteName:'Tele2 Space',type:section==='blog'&&entry?'article':'website',
   ...(entry?.cover?{images:[new URL(entry.cover,base).href]}:{})}}
}
export async function publicPage(section:string,key=''){
 const {data,entry:e,list,url}=await resolvePage(section,key)
 const job=section==='vacancies'
 const schema=e?{'@context':'https://schema.org',url,...(job?{
  '@type':'JobPosting',title:e.title,description:[e.body,e.skills,e.conditions,e.salary].filter(Boolean).join('\n'),
  datePosted:e.date||undefined,hiringOrganization:{'@type':'Organization',name:'Tele2/ALTEL Казахстан'},
  jobLocation:{'@type':'Place',address:{'@type':'PostalAddress',addressLocality:e.city,addressCountry:'KZ'}}
 }:{
  '@type':'BlogPosting',headline:e.title,description:e.intro,datePublished:e.date,
  author:{'@type':'Person',name:e.author},image:e.cover?new URL(e.cover,base).href:undefined
 })}:null
 return <>
  {schema&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/>}
  <Portal initial={data}>
   {section==='about'?<main dangerouslySetInnerHTML={{__html:companyHTML(data.home,copy).replaceAll('href="#jobs"','href="/vacancies"')}}/>:
   <main className="wrap inner narrow">
    <nav><a href="/">Tele2 Space</a> · <a href="/vacancies">Вакансии</a> · <a href="/about">О компании</a> · <a href="/blog">Блог</a></nav>
    {job&&!data.catalog?.last&&<p role="status">Каталог временно недоступен. Попробуй обновить страницу.</p>}
    {job&&data.catalog?.last&&data.catalog.error&&<p role="status">Показываем последнюю сохранённую выгрузку.</p>}
    {e?<article><h1>{e.title}</h1>
     {job?<><p>{[e.city,e.exp,e.salary].filter(Boolean).join(' · ')}</p>
       {e.body&&<><h2>Описание вакансии</h2><p>{e.body}</p></>}
       {e.skills&&<><h2>Какие навыки важны</h2><p>{e.skills}</p></>}
       {e.conditions&&<><h2>Условия</h2><p>{e.conditions}</p></>}
       {e.url&&<a className="btn soft" href={e.url} target="_blank" rel="noopener noreferrer">Откликнуться на Sobes <span aria-hidden="true">↗</span></a>}</>
      :<><p>{e.author}</p><p>{e.intro}</p>{e.body.split(/\n+/).map((s,i)=>s.startsWith('## ')?<h2 key={i}>{s.slice(3)}</h2>:<p key={i}>{s}</p>)}</>}
    </article>:<>
      <h1>{job?'Вакансии':section?'Блог Tele2 Space':data.home.title}</h1>
      {!section&&<><p>{data.home.subtitle}</p><h2>Территория возможностей</h2><p>{data.home.evp}</p>
       <section><h2>Что мы предлагаем</h2><div dangerouslySetInnerHTML={{__html:benefitsHTML(data.home.benefits)}}/></section>
       {list.length>0&&<h2>Блог Tele2 Space</h2>}</>}
      {list.map(x=><article key={x.id}><h2><a href={job?'/vacancies/'+x.id:'/blog/'+x.slug}>{x.title}</a></h2><p>{job?x.body:x.intro}</p></article>)}
    </>}
   </main>}
  </Portal>
 </>
}
