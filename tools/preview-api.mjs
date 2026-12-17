import fs from 'node:fs'
import {Readable} from 'node:stream'

// Localhost hackathon preview. Manual vacancies and publication settings persist. Uploaded files live in RAM.
const fail=(status,error)=>{throw Object.assign(new Error(error),{status})}
const clean=x=>typeof x==='string'?x.trim():''
function readFeed(){
 const source=JSON.parse(fs.readFileSync('service/src/main/resources/fixtures/jobs.json','utf8'))
 const seen=new Set(),jobs=[]
 for(const v of source){
  const id=String(v.id),dir=[101,202,303,404].indexOf(v.category?.id)
  if(v.employer_id!==122339||v.status!=='open')continue
  if(dir<0||!v.name||!/^[1-9]\d*$/.test(id)||seen.has(id))fail(503,'feed')
  seen.add(id)
  jobs.push({id,dir,title:v.name,city:v.city.name,exp:v.experience,type:v.employment,format:v.format,
   body:v.description,skills:v.requirements,conditions:v.conditions,date:v.published_at,
   url:v.url==='https://tele2.sobes.kz/vacancy/'+id?v.url:''})
 }
 return jobs
}
export function previewAPI(path='.preview-vacancies.json'){
 const saved=path&&fs.existsSync(path)?JSON.parse(fs.readFileSync(path,'utf8')):[]
 let manual=Array.isArray(saved)?saved:saved.manual
 let hidden=new Set(saved.hidden||[])
 function commit(next,excluded){
  if(path){
   fs.writeFileSync(path+'.tmp',JSON.stringify({manual:next,hidden:[...excluded]}),{mode:0o600})
   fs.renameSync(path+'.tmp',path)
  }
  manual=next;hidden=excluded
 }
 let feed=readFeed(),last=new Date(),seq=Date.now()
 const applications=[],files=new Map()
 const catalog=()=>({jobs:[...manual.filter(j=>!j.closed).map(({staff,...j})=>j),...feed.filter(j=>!hidden.has(j.id))],last,error:''})
 return async function handle(req,res,admin){
  const url=new URL(req.url,'http://127.0.0.1'),route=req.method+' '+url.pathname
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  const send=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))}
  try{
   const origin='http://'+req.headers.host
   if(req.method==='POST'&&req.headers.origin!==origin)fail(403,'origin')
   if(req.method==='POST'&&(!req.headers['content-length']||+req.headers['content-length']>6*1024*1024||req.headers['transfer-encoding']))fail(413,'size')
   if(route==='GET /open/catalog')return send(catalog())
   if(!admin&&route==='POST /open/apply'){
    const form=await new Request(origin+req.url,{method:'POST',headers:req.headers,body:Readable.toWeb(req),duplex:'half'}).formData()
    const job=clean(form.get('job')),email=clean(form.get('email')).toLowerCase(),phone=clean(form.get('phone')),fullName=clean(form.get('fullName'))
    const j=catalog().jobs.find(v=>v.id===job)
    if(!j)fail(409,'closed')
    if(form.get('consent')!=='on'||!fullName||fullName.length>120||!/^.+@[^@\s]+\.[^@\s]+$/.test(email)||email.length>180)fail(422,'invalid')
    if(phone.length>24||!/^\+?[0-9() .-]+$/.test(phone)||!/^\d{7,15}$/.test(phone.replace(/\D/g,'')))fail(422,'phone')
    if(email==='error@example.org')fail(503,'unavailable')
    const motivation=clean(form.get('motivation')).replaceAll('\r\n','\n')
    if(form.getAll('motivation').length>1||[...motivation].length>2000||motivation.includes('\0'))fail(422,'motivation')
    const file=form.get('resume'),ext=file?.name?.toLowerCase().match(/\.(pdf|docx)$/)?.[0]
    if(!ext||file.size>5*1024*1024||!file.size||form.getAll('resume').length!==1)fail(422,'resume')
    const bytes=Buffer.from(await file.arrayBuffer())
    if(ext==='.pdf'?bytes.toString('latin1',0,5)!=='%PDF-'||!bytes.includes('%%EOF'):
     bytes.toString('latin1',0,4)!=='PK\x03\x04'||!bytes.includes('word/document.xml')||!bytes.includes('[Content_Types].xml')||bytes.includes('vbaProject.bin'))fail(422,'resume')
    if(applications.some(a=>a.job===job&&a.email===email))fail(409,'duplicate')
    if(files.size>=50)fail(503,'capacity')
    const id=++seq
    files.set(id,{bytes,ext})
    applications.unshift({id,job,title:j.title,email,phone,fullName,motivation,ext,filename:file.name.slice(-180),stage:'new',at:new Date(),live:true})
    return send({ok:true})
   }
   if(!admin)fail(404,'route')
   if(route==='GET /private/applications')return send(applications)
   if(route==='GET /private/resume'){
    const id=Number(url.searchParams.get('id')),file=files.get(id)
    if(!file)fail(404,'resume')
    res.setHeader('Content-Type','application/octet-stream')
    res.setHeader('Content-Disposition','attachment; filename="resume-'+id+file.ext+'"')
    return res.end(file.bytes)
   }
   if(route==='GET /private/vacancies')return send([...manual,...feed.filter(j=>hidden.has(j.id)).map(j=>({...j,closed:true}))])
   if(req.method!=='POST'||req.headers['content-type']!=='application/json')fail(404,'route')
   if(+req.headers['content-length']>65536)fail(413,'size')
   let data=''
   req.setEncoding('utf8')
   for await(const chunk of req)data+=chunk
   const v=JSON.parse(data)
   if(route==='POST /private/stage'){
    const entry=applications.find(a=>a.id===v.id)
    if(!entry||!['new','short','interview','hold'].includes(v.stage))fail(422,'stage')
    entry.stage=v.stage
    return send(true)
   }
   if(route==='POST /private/sync'){
    feed=readFeed();last=new Date()
    return send(catalog())
   }
   if(route==='POST /private/vacancy-status'){
    if(typeof v.closed!=='boolean'||typeof v.id!=='string')fail(422,'status')
    const next=new Set(hidden)
    if(manual.some(j=>j.id===v.id)){
     commit(manual.map(j=>j.id===v.id?{...j,closed:v.closed}:j),next)
    }else{
     if(!feed.some(j=>j.id===v.id))fail(409,'source')
     if(v.closed)next.add(v.id)
     else next.delete(v.id)
     commit(manual,next)
    }
    return send(true)
   }
   if(route==='POST /private/vacancies'){
    const old=manual.find(j=>j.id===v.id)
    if(v.id&&!old)fail(409,'source')
    const doc={id:old?.id||String(++seq),manual:true,staff:old?.staff||Number(v.staff),date:old?.date||new Date().toISOString(),
     dir:v.dir,closed:v.closed===true,url:'',meta:{}}
    for(const k of ['title','city','exp','format','type','body','conditions','skills'])doc[k]=clean(v[k])
    if(!doc.title||!doc.city||!doc.body||!doc.staff||![0,1,2,3].includes(doc.dir)||!['full','part'].includes(doc.type)||!['office','remote','hybrid'].includes(doc.format))fail(422,'input')
    for(const k of ['seo','seoTitle','seoEn','seoTitleEn','seoKk','seoTitleKk'])doc.meta[k]=clean(v.meta?.[k])
    const updated=[doc,...manual.filter(j=>j.id!==doc.id)]
    commit(updated,hidden)
    return send(doc)
   }
   fail(404,'route')
  }catch(e){res.statusCode=e.status||500;send({error:e.status?e.message:'unavailable'})}
 }
}
