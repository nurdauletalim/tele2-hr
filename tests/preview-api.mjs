import http from 'node:http'
import assert from 'node:assert/strict'
import {previewAPI} from '../tools/preview-api.mjs'
import {once} from 'node:events'

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'space-check-'))
const file=path.join(dir,'state.json')
let api=previewAPI(file)
const servers=[false,true].map(admin=>http.createServer((req,res)=>api(req,res,admin)).listen(0,'127.0.0.1'))
try{
 await Promise.all(servers.map(s=>once(s,'listening')))
 const [site,admin]=servers.map(s=>'http://127.0.0.1:'+s.address().port)
 async function call(root,route,input,status=200){
  const headers={origin:root}
  let options={headers}
  if(input){
   options.method='POST'
   if(input instanceof FormData)options.body=input
   else{options.body=JSON.stringify(input);headers['content-type']='application/json'}
  }
  const res=await fetch(root+route,options)
  assert.equal(res.status,status,route+' HTTP '+res.status)
  return res.headers.get('content-type')==='application/octet-stream'?res.text():res.json()
 }
 const catalog=async()=> (await call(site,'/open/catalog')).jobs
 const imported=await catalog()
 assert.equal(imported.length,16)
 const change='/private/vacancy-status'
 const hide={id:imported[0].id,closed:true}
 await call(site,change,hide,404)
 await call(admin,change,{id:hide.id,closed:'false'},422)
 await call(admin,change,{id:'unknown',closed:true},409)
 await call(admin,change,hide)
 api=previewAPI(file)
 assert.equal((await catalog()).length,15)
 assert.equal((await call(admin,'/private/sync',{mode:'ok'})).jobs.some(j=>j.id===hide.id),false)
 assert.deepEqual((await call(admin,'/private/vacancies'))[0],{...imported[0],closed:true})
 const blocked=new FormData()
 blocked.set('job',hide.id)
 await call(site,'/open/apply',blocked,409)
 await call(admin,change,{...hide,closed:false})
 assert.deepEqual(await catalog(),imported)
 const job={id:'',title:'Тест QA',city:'Алматы',body:'Проверять интерфейсы',type:'full',dir:0,format:'hybrid',staff:2,meta:{seoTitle:'QA | Tele2',seo:'Описание'}}
 const created=await call(admin,'/private/vacancies',job)
 const live=async()=> (await catalog()).find(j=>j.id===created.id)
 assert.equal((await live()).meta.seoTitle,job.meta.seoTitle)
 assert.ok(!('staff' in (await live())))
 await call(admin,'/private/vacancies',{...job,id:imported[0].id},409)
 await call(admin,'/private/sync',{mode:'ok'})
 assert.equal((await catalog()).length,17)
 const form=new FormData()
 const pdf='%PDF-1.4\nsynthetic test\n%%EOF'
 for(const [k,v] of Object.entries({email:'qa@example.org',job:created.id,fullName:'Тестовый Кандидат'}))form.set(k,v)
 form.set('resume',new File([pdf],'QA.pdf'))
 await call(site,'/open/apply',form,422)
 form.set('consent','on')
 await call(site,'/open/apply',form,422)
 form.set('phone','    ')
 await call(site,'/open/apply',form,422)
 form.set('phone','+7 700 000 00 00')
 form.set('motivation','x'.repeat(2001))
 await call(site,'/open/apply',form,422)
 form.set('motivation','Первая строка\nВторая строка')
 await call(site,'/open/apply',form)
 await call(site,'/open/apply',form,409)
 const [a]=await call(admin,'/private/applications')
 assert.equal(a.job,created.id)
 assert.equal(a.motivation,'Первая строка\nВторая строка')
 assert.equal(a.filename,'QA.pdf')
 assert.equal(await call(admin,'/private/resume?id='+a.id),pdf)
 await call(site,'/private/resume?id='+a.id,null,404)
 await call(site,'/private/applications',null,404)
 await call(admin,'/private/stage',{id:a.id,stage:'short'})
 assert.equal((await call(admin,'/private/applications'))[0].stage,'short')
 await call(admin,change,{id:created.id,closed:true})
 assert.equal(await live(),undefined)
 await call(site,'/open/apply',form,409)
 assert.equal((await call(admin,'/private/vacancies'))[0].closed,true)
 await call(admin,change,{id:created.id,closed:false})
 assert.equal((await live()).meta.seoTitle,job.meta.seoTitle)
 await call(admin,'/private/vacancies',{...created,closed:false,title:'QA 2'})
 assert.equal((await live()).title,'QA 2')
 console.log('OK: manual job + SEO, import, consent, PDF round trip, duplicate, stage, close, reopen and port separation')
}finally{servers.forEach(s=>s.close());fs.rmSync(dir,{recursive:true})}
