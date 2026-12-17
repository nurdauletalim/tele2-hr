import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const site='http://127.0.0.1:4177',office='http://127.0.0.1:4178'
const storage={}
function boot(origin,hash='',parent=null){
 const page=origin===site?'Space':'Team'
 const script=fs.readFileSync('dist/Tele2-'+page+'-v7.html','utf8').split('<script>')[1].split('</script>')[0]
 const nodes={}
 const node=s=>nodes[s]??={innerHTML:'',addEventListener(k,fn){this[k]=fn},removeEventListener(k){delete this[k]},showModal(){this.open=true},close(){this.open=false},remove(){}}
 const document=node('document'),window=node('window'),modal=node('#modal'),app=node('#app')
 document.documentElement={};document.querySelector=node
 document.createElement=()=>node('frame')
 document.body={append(frame){
  assert.equal(frame.src,site+'/#receive-blog')
  const receiver=boot(site,'#receive-blog',window)
  frame.contentWindow=receiver.window
  window.postMessage=(data,target)=>{
   assert.equal(target,office)
   window.message({origin:site,source:receiver.window,data})
  }
  receiver.window.postMessage=(data,target)=>{
   assert.equal(target,site)
   receiver.window.message({origin:office,source:window,data:structuredClone(data)})
  }
  frame.onload()
 }}
 window.parent=parent||window
 const localStorage={getItem:k=>storage[origin+k],setItem(k,v){storage[origin+k]=v;if(origin===site)visitor.window.storage({key:k})}}
 class FileReader{
  readAsDataURL(file){file.arrayBuffer().then(bytes=>{this.result='data:'+file.type+';base64,'+Buffer.from(bytes).toString('base64');this.onload()})}
 }
 vm.runInNewContext(script,{FileReader,location:{origin,hash},document,window,localStorage,AbortController,scrollTo(){},setTimeout,clearTimeout,FormData:class{constructor(f){return f.params}}})
 return {document,node,window,app,modal,click:action=>app.click({target:{closest:()=>({dataset:{action}})}})}
}
const visitor=boot(site,'#blog'),editor=boot(office)
await new Promise(r=>setImmediate(r))
editor.click('nav:content')
editor.click('post:new')
const fields={seoTitle:'Переход в Data | Tele2 Space',seo:'Как освоить аналитику',title:'Тестовая история',intro:'Краткое описание',category:'Команда',author:'editorial',body:'<script>hello</script>'}
const submit=async(id,status)=>editor.modal.submit({preventDefault(){},target:{dataset:{kind:'article',id},params:{get:k=>fields[k],getAll:()=>[]}},submitter:{value:status}})
await submit('new','draft')
assert.doesNotMatch(visitor.app.innerHTML,/Тестовая история/)
const id=JSON.parse(storage[office+'team-demo7']).posts[0].id
editor.click('post:'+id)
await submit(id,'published')
assert.match(visitor.app.innerHTML,/Тестовая история/)
assert.match(visitor.app.innerHTML,/Редакция Tele2 Space/)
assert.doesNotMatch(storage[site+'space7-local-posts-v7'],/admin@space.test|analytics@example.org/)
const detail=boot(site,'#post/'+id)
await new Promise(r=>setImmediate(r))
assert.match(detail.app.innerHTML,/&lt;script&gt;hello/)
console.log('OK: draft stays private, publication reaches open blog, reload persists and text is escaped')
assert.equal(detail.document.title,fields.seoTitle)
assert.equal(detail.node('meta[name=description]').content,fields.seo)
const openJob=()=>boot(site,'#job/56112')
const job=openJob()
await new Promise(r=>setImmediate(r))
assert.match(job.document.title,/Продуктовый аналитик · Алматы/)
const jobForm=async(values)=>editor.modal.submit({preventDefault(){},target:{dataset:{kind:'jobseo',id:'56112'},params:{get:k=>values[k],getAll:()=>[]}}})
editor.click('view:4')
editor.click('jobseo:56112')
assert.match(editor.modal.innerHTML,/readonly/)
assert.doesNotMatch(editor.modal.innerHTML,/>Сохранить<\/button>/)
editor.click('close')
await jobForm({seoTitle:'Denied'})
assert.doesNotMatch(job.document.title,/Denied/)
editor.click('view:3')
editor.click('nav:content')
assert.doesNotMatch(editor.app.innerHTML,/jobseo:56112|SEO вакансий/)
editor.click('nav:inbox')
assert.match(editor.app.innerHTML,/jobseo:56112/)
assert.doesNotMatch(editor.app.innerHTML,/ts-owner|ts-status|addjob|Отклики/)
assert.doesNotMatch(editor.app.innerHTML,/analytics@example.org/)
editor.click('jobseo:56112')
assert.match(editor.modal.innerHTML,/>Сохранить<\/button>/)
await jobForm({seoTitle:'Аналитик в Tele2',seo:'Эксперименты и отчёты',seoTitleKk:'Талдаушы',seoEn:'Product analytics'})
const saved=openJob()
await new Promise(r=>setImmediate(r))
assert.equal(saved.document.title,'Аналитик в Tele2')
assert.equal(saved.node('meta[name=description]').content,'Эксперименты и отчёты')
assert.match(saved.app.innerHTML,/<h1>Продуктовый аналитик<\/h1>/)
assert.doesNotMatch(storage[site+'space7-job-seo-v7'],/@|\.pdf/)
storage[site+'space7-lang']='"KK"'
const kk=openJob()
await new Promise(r=>setImmediate(r))
assert.equal(kk.document.title,'Талдаушы')
assert.equal(kk.node('meta[name=description]').content,'Эксперименты и отчёты')
editor.click('jobseo:56112')
await jobForm({})
const reset=openJob()
await new Promise(r=>setImmediate(r))
assert.match(reset.document.title,/Продуктовый аналитик · Алматы/)
console.log('OK: article metadata, job SEO access, title, description, Sobes content unchanged, language fallback, reset')
editor.click('nav:authors')
assert.match(editor.app.innerHTML,/Добавить автора/)
editor.click('removeAuthor:a1')
assert.match(editor.modal.innerHTML,/Сначала выбери другого автора/)
editor.click('close')
const portraitFile=new File([fs.readFileSync('web/public/story.webp')],'author.webp',{type:'image/webp'})
const authorForm=async(kind,id,values)=>editor.modal.submit({preventDefault(){},target:{dataset:{kind,id},params:{get:k=>values[k],getAll:()=>[]}}})
editor.click('author:new')
await authorForm('author','new',{name:'Тестовый Автор',position:'Редактор',bio:'Об авторе',photo:portraitFile})
const next=JSON.parse(storage[office+'team-demo7']).authors[0]
assert.doesNotMatch(storage[site+'space7-local-authors-v7'],/Тестовый Автор/)
editor.click('nav:content')
editor.click('post:'+id)
assert.match(editor.modal.innerHTML,/Тестовый Автор/)
fields.author=next.id
await submit(id,'published')
assert.match(visitor.app.innerHTML,/Тестовый Автор/)
const authorPage=boot(site,'#author/'+next.id)
await new Promise(r=>setImmediate(r))
assert.match(authorPage.app.innerHTML,/class="author-photo" src="data:image\/webp;base64,/)

editor.click('nav:authors')
editor.click('author:'+next.id)
await authorForm('author',next.id,{name:'Автор после правки',position:'Тест',bio:'Биография'})
assert.match(visitor.app.innerHTML,/Автор после правки/)
editor.click('removeAuthor:editorial')
await authorForm('removeAuthor','editorial',{})
assert.doesNotMatch(editor.app.innerHTML,/Редакция Tele2 Space/)
console.log('OK: authors, edit, reassignment, publication and protected removal')
editor.click('nav:content')
for(const key of [id,'story1']){
 const original=JSON.parse(storage[office+'team-demo7']).posts.find(p=>p.id===key)
 const direct=boot(site,'#post/'+original.slug)
 await new Promise(r=>setImmediate(r))
 assert.ok(direct.app.innerHTML.includes(original.title))
 const form={dataset:{id:key},querySelector:()=>({})}
 editor.modal.querySelector=()=>form
 editor.click('post:'+key)
 assert.ok(editor.modal.innerHTML.includes('Предпросмотр')&&editor.modal.innerHTML.includes('Скрыть с сайта'))
 editor.click('togglePost')
 direct.window.storage({key:'space7-local-posts-v7'})
 assert.ok(!direct.app.innerHTML.includes(original.title)&&!visitor.app.innerHTML.includes(original.title))
 assert.ok(!storage[site+'space7-local-posts-v7'].includes(original.title))
 assert.ok(JSON.parse(storage[office+'team-demo7']).posts.find(p=>p.id===key).hiddenFromSite)
 editor.click('togglePost')
 direct.window.storage({key:'space7-local-posts-v7'})
 assert.ok(direct.app.innerHTML.includes(original.title)&&visitor.app.innerHTML.includes(original.title))
}
console.log('OK: hiding and restoring seeded and authored stories including open direct URLs')
