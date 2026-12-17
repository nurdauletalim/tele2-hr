// Exercise the same TypeScript entry points as Next, without their offline demo arguments.
// The HTTP stub stands in for Java and the Payload directory. No network outside loopback.
import http from 'node:http'
import {once} from 'node:events'
import {stripTypeScriptTypes} from 'node:module'
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {previewAPI} from '../tools/preview-api.mjs'

const fixture=previewAPI(false), ports=[], servers=[], calls=[]
const admin={id:1,roles:['super-admin'],email:'admin@space.test'}
const stub={
 '/api/users/me':{user:admin},'/desk/directory':{staff:[admin],defaultOwner:1},
 '/api/job-seo':{docs:[]},'/api/owners':{docs:[]}
}
const json=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const source=path=>stripTypeScriptTypes(fs.readFileSync('web/src/'+path+'.ts','utf8')).replace(/^import .*$/gm,'').replaceAll('export function','function')
const init=['content/layout','ui/theme','content/catalog','content/seo'].map(source).join('\n')
async function waitFor(check){
 for(let i=0;i<100;i++){if(check())return;await new Promise(r=>setTimeout(r,25))}
 throw Error('timeout '+String(check))
}
async function boot(team,initial){
 const origin=ports[+team], elements={}, store={}
 function el(k){
  return elements[k]??={classList:{add(){},remove(){}},innerHTML:'',close(){this.open=false},showModal(){this.open=true},
   addEventListener(event,fn){(this[event]??=[]).push(fn)},
   fire(event,data){return Promise.all((this[event]||[]).map(fn=>fn(data)))},querySelector:el}
 }
 const doc=el('doc'),win=el('win'),app=el('#app'),modal=el('#modal')
 doc.documentElement={dataset:{}}
 const location=new URL(team?'/desk':'/vacancies/56112',origin)
 const api=(path,init={})=>fetch(new URL(path,origin),{...init,headers:{...init.headers,Origin:origin}})
 const context={document:doc,window:win,location,initial,icons:json('web/src/content/icons.json'),copy:json('web/src/content/copy.json'),
  localStorage:{getItem:k=>store[k],setItem:(k,v)=>{store[k]=v}},AbortController,scrollTo(){},fetch:api,
  FormData:class{constructor(f){return f.params}},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){}}
 const dispose=vm.runInNewContext(init+'\n'+source(team?'ui/team':'ui/portal')+'\n'+(team?"mountTeam(['super-admin'],icons)":"mountPortal(initial,copy,icons)"),context)
 const click=action=>(team?app:doc).fire('click',{target:{closest:s=>s==='a'?null:{dataset:{do:action,action}}}})
 return {store,app,modal,win,api,click,dispose}
}
try{
 for(const team of [false,true]){
  const server=http.createServer((req,res)=>{
   const path=req.url.split('?')[0]
   calls.push(req.method+' '+path)
   if(team&&Object.hasOwn(stub,path)||path==='/open/event'){
    req.resume();res.setHeader('Content-Type','application/json')
    return res.end(JSON.stringify(stub[path]||{ok:true}))
   }
   return fixture(req,res,team)
  })
  servers.push(server)
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  ports.push('http://127.0.0.1:'+server.address().port)
 }
 const catalog=await (await fetch(ports[0]+'/open/catalog')).json()
 const site=await boot(false,{...json('tests/public.json'),catalog})
 assert.match(site.app.innerHTML,/Продуктовый аналитик/)
 assert.equal(calls.filter(x=>x==='GET /open/catalog').length,1)
 const desk=await boot(true)
 await waitFor(()=>desk.app.innerHTML.includes('job:56112'))
 await desk.click('job:56112')
 assert.doesNotMatch(desk.app.innerHTML,/wire@example.org/)
 await site.click('apply:56112')
 assert.match(site.modal.innerHTML,/cv-form/)
 const params=new FormData()
 for(const [k,v] of Object.entries({email:'wire@example.org',motivation:'Первая строка\n<тест>',fullName:'Учебный Кандидат',phone:'+7 700 000 00 00',consent:'on'}))params.set(k,v)
 const pdf='%PDF-1.4\nExample\n%%EOF'
 params.set('resume',new File([pdf],'example.pdf',{type:'application/pdf'}))
 await site.modal.fire('submit',{preventDefault(){},target:{params,isConnected:true,dataset:{id:'56112',form:'apply'},querySelector(){return {value:'',validity:{valid:false}}}}})
 assert.match(site.modal.innerHTML,/отклик принят/)
 assert.doesNotMatch(JSON.stringify(site.store),/wire@example.org/)
 site.modal.close()
 await desk.win.fire('focus')
 assert.match(desk.app.innerHTML,/wire@example.org/)
 assert.ok(desk.app.innerHTML.includes('Первая строка\n&lt;тест&gt;'))
 const path=desk.app.innerHTML.match(/href="(\/private\/resume\?id=\d+)"/)[1]
 assert.equal(await (await desk.api(path)).text(),pdf)
 assert.equal((await site.api(path)).status,404)
 await desk.click('stage:short')
 await waitFor(()=>desk.app.innerHTML.includes('data-action="stage:short" aria-pressed="true"'))
 assert.equal((await (await desk.api('/private/applications')).json())[0].stage,'short')
 await desk.click('status:closed')
 await waitFor(()=>calls.includes('POST /private/vacancy-status'))
 await waitFor(()=>desk.app.innerHTML.includes('Вакансия закрыта.'))
 await site.win.fire('focus')
 assert.doesNotMatch(site.app.innerHTML,/data-do="apply:56112"/)
 await desk.click('status:active')
 await waitFor(()=>calls.filter(x=>x==='POST /private/vacancy-status').length===2)
 await waitFor(()=>desk.app.innerHTML.includes('Вакансия снова доступна'))
 await site.win.fire('focus')
 assert.match(site.app.innerHTML,/data-do="apply:56112"/)
 site.dispose();desk.dispose()
 console.log('OK: non-demo portal + desk over HTTP fixture, hydration, multipart, auto-refresh, PDF, stage and visibility')
}finally{for(const server of servers){server.closeAllConnections();server.close()}}
