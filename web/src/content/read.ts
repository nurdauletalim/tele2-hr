import {seoFields} from './seo'
import {getPayload} from 'payload'
import config from '@payload-config'
import homeDefaults from './home.json'
import {headers} from 'next/headers'
import {redirect} from 'next/navigation'
export async function authorized(){
 const p=await getPayload({config})
 const {user}=await p.auth({headers:await headers()})
 if(!user)redirect('/login')
 return user
}
function media(v:any){
 return v?.filename?'/api/media/file/'+encodeURIComponent(v.filename):''
}
export async function content(preview=false,target?:number){
 const p=await getPayload({config})
 const home:any=await p.findGlobal({slug:'home',depth:1,draft:preview&&!target,overrideAccess:true})
 const published=await p.find({collection:'posts',draft:false,overrideAccess:true,where:{_status:{equals:'published'}},pagination:false,depth:2,sort:'-date'})
 const docs:any[]=published.docs.filter(a=>!a.hiddenFromSite&&(!target||Number(a.id)!==target))
 if(preview&&target){
  const draft=await p.findByID({collection:'posts',id:target,draft:true,depth:2})
  docs.unshift(draft)
 }
 const authors=new Map()
 const posts=docs.filter(a=>a.author?.id&&a.slug&&a.title).map(a=>{
  const id=String(a.author.id)
  authors.set(id,{id,name:a.author.name,position:a.author.position,bio:a.author.bio,photo:media(a.author.photo)})
  return {id:String(a.id),title:a.title,body:a.body||'',slug:a.slug,date:a.date,author:a.author.name,authorId:id,cover:media(a.cover),document:media(a.document),tags:a.tags||'',intro:a.intro||'',category:a.category||'',...seoFields(a)}
 })
 const fields=[...Object.keys(homeDefaults),'jobsTitle','jobsSeo','blogTitle','blogSeo']
 const values=Object.fromEntries(fields.filter(key=>typeof home[key]==='string').map(k=>[k,home[k]]))
 const meta=await p.find({collection:'job-seo',overrideAccess:true,pagination:false,depth:0})
 const jobSEO=Object.fromEntries(meta.docs.map(d=>[d.job,seoFields(d)]))
 return {jobSEO,posts,authors:[...authors.values()],home:{...homeDefaults,...values,hero:media(home.hero)}}
}
