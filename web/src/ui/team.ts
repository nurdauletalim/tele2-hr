import {storyText} from '../content/layout'
import {mountTheme} from './theme'
import {seoFields,searchMeta} from '../content/seo'
export function mountTeam(roles:string[],icons:any,demo?:any){
 const app=document.querySelector('#app') as HTMLElement
 const dialog=document.querySelector('#modal') as HTMLDialogElement
 const abort=new AbortController(),signal=abort.signal
 const theme=mountTheme(signal)
 const h=(x:any)=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const icon=(x:string)=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[x]||[]).map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
 const roleNames={'super-admin':'Super Admin',recruiter:'Recruiter',editor:'Editor'}
 const stages={new:'Новый',short:'Шорт-лист',interview:'Интервью',hold:'В резерве'}
 const labels={example:'Есть пример',missing:'Нет упоминания',clarify:'Уточнить'}
 const logo='<span class="wordmark"><img src="data:image/png;base64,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" alt="Tele2"></span>'
 const names={inbox:'Вакансии',content:'Контент',authors:'Авторы',users:'Команда'}
 const marks={inbox:'BriefcaseBusiness',content:'BookOpen',authors:'UserRound',users:'Users'}
 const allow=(r:string)=>roles.includes('super-admin')||roles.includes(r)
 const canRecruit=(u:any)=>u.roles.some(r=>['super-admin','recruiter'].includes(r))
 const link=(key:string,name:string,cls='')=>'<button type="button" class="'+cls+'" data-action="'+key+'">'+name+'</button>'
 const readable=(t:string)=>new Date(t).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
 const uri=(path:string)=>path
 const route=(path:string,title:string)=>'<a class="ts-route" href="'+uri(path)+'">'+title+icon('ExternalLink')+'</a>'
 let active=allow('recruiter')?'inbox':'content',scope='mine',job='',chosen=0,uid=1,email='',msg='',busy=false
 let remote=false
 let users:any[]=demo?.users||[],apps:any[]=demo?.apps||[],analyses:any={},jobs:any[]=demo?.jobs||[],owners:any[]=[],posts:any[]=demo?.posts||[],authors:any[]=demo?.authors||[]
 let jobSEO:Record<string,any>={}
 let defaultOwner=1
 const storeKey='team-demo7'
 const connected=!!demo&&location.origin==='http://127.0.0.1:4178'&&typeof fetch==='function'
 if(demo){
  try{
   const d=JSON.parse(localStorage.getItem(storeKey)||'null')
   if(d?.users?.length){apps=d.apps;users=d.users;posts=d.posts||posts;authors=(d.authors||authors).map((a:any)=>a.id==='a1'&&a.photo===undefined?{...a,photo:demo.authors.find(x=>x.id==='a1')?.photo}:a);owners=d.owners||[];jobSEO=d.jobSEO||{};if(!connected)jobs=[...(d.manual||[]),...jobs.map(j=>({...j,closed:d.hidden?.includes(j.id)||false}))]}
  }catch{}
  for(const p of posts)if(p.id==='story1'&&p.cover?.startsWith('data:image/webp;base64,UklGRqTRAQBXRUJQVlA4IJjRAQBQEQmdASpiBHoFPj0ejEUi'))
   p.cover=demo.posts.find(x=>x.id===p.id)?.cover||p.cover
  if(!owners.length)owners=jobs.map((j,i)=>({job:j.id,staff:j.id==='56045'?2:[1,2,4][i%3]}))
  uid=users.find(u=>u.id===1)?.id||users[0].id
  roles=users.find(u=>u.id===uid).roles
 }
 function save(){
  if(demo)try{localStorage.setItem(storeKey,JSON.stringify({apps:apps.filter(a=>!a.live),users,posts,authors,owners,jobSEO,hidden:connected?[]:jobs.filter(j=>j.closed&&!j.manual&&!j.archived).map(j=>j.id),manual:connected?[]:jobs.filter(j=>j.manual)}))}
  catch{throw Error('Не удалось сохранить данные в браузере. Проверь свободное место или уменьши размер обложки.')}
 }
 async function api(path:string,body?:any,method='POST'){
  const req:any={cache:'no-store',signal}
  if(body!==undefined||method==='DELETE'){
   req.method=method
   if(body instanceof FormData)req.body=body
   else if(body!==undefined){req.headers={'Content-Type':'application/json'};req.body=JSON.stringify(body)}
  }
  const r=await fetch(path,req)
  if(r.status===401){location.href='/login';throw Error('Войди в панель ещё раз.')}
  if(!r.ok)throw Error(r.status===403?'Нет доступа. Обнови страницу.':r.status===409?'Запись уже изменилась. Обнови страницу.':'Не удалось сохранить изменения или получить данные. Проверь поля и повтори попытку.')
  return r.status===204?null:r.json()
 }
 async function all(resource:string){
  let docs:any[]=[],page=1
  for(;;){
   const result=await api('/api/'+resource+(resource.includes('?')?'&':'?')+'limit=100&page='+page)
   docs=docs.concat(result.docs)
   if(!result.hasNextPage)return docs
   page++
  }
 }
 function owner(id:string){
  const assigned=owners.find(o=>o.job===id)?.staff??jobs.find(j=>j.id===id)?.staff
  return users.find(u=>u.id===assigned&&canRecruit(u))||users.find(u=>u.id===defaultOwner&&canRecruit(u))||users.find(canRecruit)
 }
 function profile(){
  const account=demo?users.find(u=>u.id===uid)?.email:email
  const badge='<span class="ts-avatar">'+h((account||'').slice(0,2).toUpperCase())+'</span><span><b>'+h(account)+'</b><small>'+roles.map(r=>roleNames[r]).join(' + ')+'</small></span>'
  return '<div class="ts-profile">'+badge+(demo?icon('ChevronDown')+'<select id="ts-view" aria-label="Текущий пользователь">'+users.map(u=>'<option value="'+u.id+'" '+(u.id===uid?'selected':'')+'>'+h(u.email)+'</option>').join('')+'</select>':'')+'</div>'
 }
 function evidence(item:any){
  const a=analyses[item.id]
  return '<div class="ts-ai"><div class="ts-row"><strong>'+icon('Sparkles')+' AI-разбор</strong>'+(item.cv?link('review',a?'Повторить разбор':'Сравнить с вакансией','ts-main'):'')+'</div>'+
  (!item.cv?item.ext?'<p>Резюме доступно для ручного просмотра. В демо AI работает только с учебными профилями.</p>':'<p>Оставлен только email. Для сравнения нужен пример опыта.</p>':!a?'<p>Проверим каждое требование вакансии и предложим вопросы для интервью.</p>':a.map(f=>'<div class="ts-finding"><div class="ts-row"><b>'+h(f.skill)+'</b><small class="ts-pill '+h(f.state)+'">'+labels[f.state]+'</small></div>'+(f.quote?'<p>«'+h(f.quote)+'»</p>':'')+'<div>'+h(f.question)+'</div></div>').join(''))+'</div>'
 }
 const defaultCandidates=()=>({query:'',stage:'',order:'newest'})
 let candidates=defaultCandidates(), ranking='best'
 function visibleCandidates(list:any[]){
  const q=candidates.query.trim().toLowerCase()
  const direction=candidates.order==='oldest'?1:-1
  return list.filter(a=>(!candidates.stage||a.stage===candidates.stage)&&a.email.toLowerCase().includes(q))
   .sort((a,b)=>direction*(new Date(a.at).getTime()-new Date(b.at).getTime()||a.id-b.id))
 }
 function candidateToolbar(){
  return '<div class="candidate-tools">'+
   '<label>Email кандидата<input type="search" data-candidate="query" placeholder="Поиск по email" value="'+h(candidates.query)+'"></label>'+
   '<label>Этап отбора<select data-candidate="stage">'+options({'':'Все этапы',...stages},candidates.stage)+'</select></label>'+
   '<label>Дата отклика<select data-candidate="order">'+options({newest:'Сначала новые',oldest:'Сначала старые'},candidates.order)+'</select></label>'+
   '<button type="button" title="Сбросить фильтры" aria-label="Сбросить фильтры откликов" data-action="resetCandidates">'+icon('X')+'</button></div>'
 }
 function candidateChange(e:any){
  const field=e.target.dataset?.candidate
  if(!job||!allow('recruiter')||busy||!field||!Object.hasOwn(candidates,field))return
  if(candidates[field]===e.target.value)return
  candidates[field]=e.target.value
  const j=jobs.find(v=>v.id===job)
  if(!j)return
  const visible=visibleCandidates(apps.filter(a=>a.job===job))
  chosen=visible[0]?.id||0
  const area=app.querySelector?.('#candidate-results')
  if(!area){render();return}
  area.innerHTML=candidateGrid(j,visible)
  for(const button of app.querySelectorAll('.review-line'))button.classList.toggle('current',button.getAttribute('data-action')==='inspect:'+chosen)
 }
 app.addEventListener('input',candidateChange,{signal})
 app.addEventListener('change',candidateChange,{signal})
 function orderedReviews(list:any[]){
  const score=(a:any)=>{
   const rows=analyses[a.id]
   return rows?.length?rows.filter(f=>f.state==='example').length/rows.length:null
  }
  return [...list].sort((a,b)=>{
   const x=score(a),y=score(b)
   if(x===null||y===null)return Number(x===null)-Number(y===null)
   return ranking==='best'?y-x:x-y
  })
 }
 const batches:Record<string,boolean>={}
 async function reviewOne(item:any){
  if(!allow('recruiter')||!item?.cv||item.job!==job)throw Error('Нет тестового профиля.')
  const result=demo?demo.analysis[item.id]:await api('/private/review',{id:item.id})
  if(!Array.isArray(result))throw Error('Не удалось проверить профиль.')
  analyses[item.id]=result
 }
 async function reviewAll(){
  const target=jobs.find(j=>j.id===job&&!j.closed)
  if(!target||!allow('recruiter')||busy)return
  const eligible=apps.filter(a=>a.job===job&&a.cv)
  if(!eligible.length)return
  busy=true
  let failed=0
  try{
   for(const [i,item] of eligible.entries()){
    msg='Сравниваем профили с вакансией · '+(i+1)+' из '+eligible.length
    render()
    delete analyses[item.id]
    try{await reviewOne(item)}catch{failed++}
    if(signal.aborted)return
   }
   batches[job]=true
   msg=failed?'Не удалось проверить профилей — '+failed+'. Повтори разбор.':''
  }finally{busy=false;if(!signal.aborted)render()}
 }
 function verdict(result:any[]){
  if(!result?.length)return '<span class="review-verdict">Нет данных для оценки</span>'
  const examples=result.filter(f=>f.state==='example').length
  const unclear=result.filter(f=>f.state==='clarify').length
  const minimum=Math.ceil(result.length*0.75)
  const [style,label]=examples>=minimum?['yes','Проходит']:examples+unclear>=minimum?['check','Нужно уточнить']:['no','Пока не проходит']
  return '<span class="review-verdict '+style+'">'+label+' · '+examples+' из '+result.length+'</span>'
 }
 function batchPanel(j:any,list:any[]){
  if(j.closed||!allow('recruiter'))return ''
  const eligible=list.filter(a=>a.cv)
  const done=!!batches[j.id]
  const heading='<div class="ts-row"><strong>'+icon('Sparkles')+' AI-отбор по вакансии</strong>'+
   (eligible.length?link('reviewall',done?'Повторить разбор':'Сравнить все отклики · '+list.length,'ts-main'):'')+'</div>'
  const hint=!list.length?'Здесь появится сравнение, когда поступят отклики.':!eligible.length?'Нет тестовых профилей для сравнения. Загруженные резюме можно проверить вручную.':
   done?'Разобрано '+eligible.filter(a=>analyses[a.id]).length+' из '+list.length+'. Нажми на строку, чтобы посмотреть детали отклика.':
   'Проверим примеры опыта по каждому требованию. Доступно тестовых профилей — '+eligible.length+' из '+list.length+'.'
  const sorter=done&&list.length>1?'<label class="review-sort">Соответствие требованиям<select id="review-order">'+options({best:'Сначала больше совпадений',least:'Сначала меньше совпадений'},ranking)+'</select></label>':''
  const rows=!done&&eligible.length?'':orderedReviews(list).map(a=>{
   const result=analyses[a.id]
   const missing=!a.cv?(a.ext?'Проверить вручную':'Без резюме'):!result?'Ошибка разбора':''
   const resultLabel=missing?'<span class="review-verdict">'+missing+'</span>':verdict(result)
   const info=missing?'': '<span class="review-counts">'+Object.entries(labels).map(([state,label])=>'<span class="ts-pill '+state+'">'+label+' · '+result.filter(x=>x.state===state).length+'</span>').join('')+'</span>'
   return link('inspect:'+a.id,'<span class="review-person"><b>'+h(a.fullName||a.email)+'</b>'+resultLabel+'</span>'+info,'review-line'+(a.id===chosen?' current':''))
  }).join('')
  return '<section class="ts-card batch"><div>'+heading+'<p>'+hint+'</p>'+(done?'<small>Для рекомендации «Проходит» нужны примеры опыта по 75% требований или больше.</small>':'')+'</div>'+sorter+rows+'</section>'
 }
 const blankFilters=()=>({query:'',staff:'',status:'',responses:''})
 let filters=blankFilters()
 const statusPill=(j:any)=>'<span class="vac-status '+(j.closed?'closed':'active')+'">'+(j.closed?'Закрыта':'Активна')+'</span>'
 const options=(map:any,selected:any)=>Object.entries(map).map(([key,label])=>'<option value="'+h(key)+'"'+(String(selected)===key?' selected':'')+'>'+h(label)+'</option>').join('')
 function statusControl(j:any){
  if(j.archived||remote)return statusPill(j)
  return '<label class="vac-switch">Статус<span class="vac-status '+(j.closed?'closed':'active')+'">'+
   (j.closed?'Закрыта':'Активна')+icon('ChevronDown')+
   '<select id="ts-status" aria-label="Статус вакансии">'+options({active:'Активна',closed:'Закрыта'},j.closed?'closed':'active')+'</select></span></label>'
 }
 async function changeStatus(value:string){
  const j=jobs.find(j=>j.id===job)
  if(!allow('recruiter')||!j||j.archived||!['active','closed'].includes(value))return
  const closed=value==='closed'
  if(!!j.closed===closed)return
  if(!demo||connected)await api('/private/vacancy-status',{id:j.id,closed})
  const previous=j.closed
  j.closed=closed
  if(demo&&!connected)try{save()}catch(e){j.closed=previous;throw e}
  if(connected)syncBlog()
  msg=closed?'Вакансия закрыта. Отклики сохранены.':'Вакансия снова доступна на сайте.'
 }
 const jobScope=()=>jobs.filter(j=>(owner(j.id)?.id===uid)===(scope==='mine'))
 function vacancyRows(){
  const count=(id:string)=>apps.filter(a=>a.job===id).length
  const q=filters.query.trim().toLowerCase()
  const list=jobScope().filter(j=>
   (!q||[j.title,j.city,j.id].join(' ').toLowerCase().includes(q))&&
   (!filters.staff||String(owner(j.id)?.id)===filters.staff)&&
   (!filters.status||(j.closed?'closed':'active')===filters.status)&&
   (!filters.responses||filters.responses==='asc'||filters.responses==='desc'||(count(j.id)>0)===(filters.responses==='some')))
  list.sort((a,b)=>(filters.responses==='asc'?1:-1)*(count(a.id)-count(b.id)))
  return list.map(j=>link('job:'+h(j.id),'<span class="vac-title"><b>'+h(j.title)+'</b><small>'+h([j.city,({hybrid:'Гибрид',remote:'Удалённо',office:'Офис'})[j.format],j.manual?'Вручную':'Sobes.kz'].filter(Boolean).join(' · '))+'</small></span><span class="vac-owner">'+h(owner(j.id)?.email||'Не назначен')+'</span>'+statusPill(j)+'<span class="vac-number '+(count(j.id)?'filled':'')+'">'+count(j.id)+'</span>'+icon('ChevronLeft'),'vac-row')).join('')||
   '<div class="vac-empty">Вакансий по этим условиям нет. '+link('clearfilters','Сбросить фильтры','ts-back')+'</div>'
 }
 function inbox(){
  const vacancy=jobs.find(j=>j.id===job)
  if(vacancy)return detail(vacancy)
  const total=jobs.filter(j=>owner(j.id)?.id===uid).length
  const tabs=[['mine','Мои вакансии',total],['others','Вакансии коллег',jobs.length-total]]
  const staff=Object.fromEntries(jobScope().map(j=>owner(j.id)).filter(Boolean).map(u=>[u.id,u.email]))
  const select=(key:string,label:string,items:any)=>'<label>'+label+'<select data-filter="'+key+'">'+options(items,filters[key])+'</select></label>'
  return '<div class="vac-tools"><div class="ts-tabs">'+tabs.map(([k,title,n])=>link('scope:'+k,title+' <span>'+n+'</span>',scope===k?'on':'')).join('')+'</div>'+
   '<div class="vac-actions">'+link('syncjobs',icon('RotateCcw')+' Выгрузить из Sobes.kz','ts-light')+(remote?'':link('addjob',icon('Plus')+' Добавить вакансию','ts-main'))+'</div></div>'+
   '<div class="vac-table"><div class="vac-head"><label>Вакансия<input type="search" data-filter="query" placeholder="Название или город" value="'+h(filters.query)+'"></label>'+
   select('staff','Ответственный',{'':'Все',...staff})+select('status','Статус',{'':'Все',active:'Активна',closed:'Закрыта'})+
   select('responses','Отклики',{'':'Все',some:'Есть',none:'Нет',desc:'Больше',asc:'Меньше'})+
   '<button aria-label="Сбросить фильтры" title="Сбросить фильтры" type="button" data-action="clearfilters">'+icon('X')+'</button></div><div id="vac-results">'+vacancyRows()+'</div></div>'
 }
 function filterTable(e:any){
  const field=e.target.dataset?.filter
  if(!field||!Object.hasOwn(filters,field))return
  filters[field]=e.target.value
  const area=app.querySelector('#vac-results')
  if(area)area.innerHTML=vacancyRows()
 }
 app.addEventListener('input',filterTable,{signal})
 app.addEventListener('change',filterTable,{signal})
 function resumePanel(a:any){
  const file=a.ext&&['.pdf','.docx'].includes(a.ext)
  const text=file?h(a.filename||'resume-'+a.id+a.ext):'Резюме не прикреплено'
  return '<div class="resume-panel '+(file?'has-file':'no-file')+'">'+icon(file?'FileText':'Info')+'<div><b>Резюме</b><span>'+text+'</span></div>'+
   (file?'<a href="/private/resume?id='+Number(a.id)+'" download aria-label="Скачать резюме">'+icon('Download')+' Скачать</a>':'')+'</div>'
 }
 function stageTabs(item:any){
  return '<div class="ts-stage"><b>Этап отбора</b><div role="group" aria-label="Изменить этап" class="stage-flow">'+Object.entries(stages).map(([key,label])=>
   '<button type="button" data-action="stage:'+key+'" aria-pressed="'+(key===item.stage)+'">'+label+'</button>').join('')+'</div></div>'
 }
 function openVacancy(key:string){
  if(!allow('recruiter'))return
  const j=key==='new'?{id:'',manual:true,dir:0,format:'office',type:'full'}:jobs.find(j=>j.id===key)
  if(!j)return
  const manual=j.manual,lock=manual?'':' readonly'
  const input=(field:string,label:string,max:number,required=false)=>'<label>'+label+'<input name="'+field+'" maxlength="'+max+'" value="'+h(j[field])+'"'+lock+(required?' required':'')+'></label>'
  const select=(field:string,label:string,choices:any)=>'<label>'+label+'<select name="'+field+'"'+(manual?'':' disabled')+'>'+options(!manual&&choices[j[field]]===undefined?{[j[field]]:'Не указано',...choices}:choices,j[field])+'</select></label>'
  const area=(field:string,label:string,required=false)=>'<label>'+label+'<textarea name="'+field+'" rows="3" maxlength="5000"'+lock+(required?' required':'')+'>'+h(j[field])+'</textarea></label>'
  const edit=manual||allow('editor')
  const fields=(manual?'':remote?'<small>Вакансия и статус обновляются из Sobes.kz. Здесь можно изменить SEO.</small>':'<small>Описание обновляется из Sobes.kz. Статус на сайте можно изменить в карточке вакансии.</small>')+
    input('title','Название вакансии',180,true)+
    '<div class="ts-pair">'+input('city','Город',100,true)+select('dir','Направление',['IT и Data','Сеть и технологии','Бэк-офис','Клиентский сервис'])+'</div>'+
    '<div class="ts-pair">'+select('type','Занятость',{full:'Полная',part:'Частичная'})+select('format','Формат работы',{office:'Офис',hybrid:'Гибрид',remote:'Удалённо'})+'</div>'+
    '<div class="ts-pair">'+input('exp','Опыт работы',100)+'<label>Статус<select name="status" '+(manual?'':'disabled')+'>'+options({active:'Активна',closed:'Закрыта'},j.closed?'closed':'active')+'</select></label></div>'+
    area('body','Задачи',true)+input('skills','Навыки через запятую',600)+area('conditions','Условия')+
    '<details class="seo-story" open><summary>SEO вакансии</summary>'+seoBlock('job',j,manual?j.meta:jobSEO[key],!edit)+'</details>'
  openForm(manual?'vacancy':'jobseo',key,key==='new'?'Новая вакансия':edit?'Редактирование вакансии':'Вакансия',fields,
   edit?'<button type="submit" class="ts-main">'+(key==='new'?'Создать вакансию':'Сохранить')+'</button>':link('close','Закрыть','ts-light'))
 }
 async function writeVacancy(key:string,params:FormData){
  const old=jobs.find(j=>j.id===key)
  if(!allow('recruiter')||(key!=='new'&&!old?.manual))throw Error('Эта вакансия обновляется из Sobes.kz.')
  const val=(k:string)=>String(params.get(k)||'').trim()
  const body={id:old?.id||'',staff:old?.staff||uid,title:val('title'),city:val('city'),dir:Number(val('dir')),type:val('type'),format:val('format'),exp:val('exp'),body:val('body'),conditions:val('conditions'),skills:val('skills'),closed:val('status')==='closed',meta:fieldsFrom(params)}
  if(!body.title||!body.city||!body.body)throw Error('Укажи название, город и задачи.')
  const doc=demo&&!connected?{...body,id:old?.id||String(Date.now()),date:old?.date||new Date().toISOString(),url:'',manual:true}:await api('/private/vacancies',body)
  const previous=jobs
  jobs=[doc,...jobs.filter(j=>j.id!==doc.id)]
  if(demo&&!connected)try{save()}catch(err){jobs=previous;throw err}
  filters=blankFilters();scope=owner(doc.id)?.id===uid?'mine':'others'
  if(connected)syncBlog()
  msg=old?'Вакансия обновлена':'Вакансия создана'
 }
 function combine(feed:any[],manual:any[]){
  const ids=new Set(manual.map(j=>j.id))
  const list=[...manual,...feed.filter(j=>!j.manual&&!ids.has(j.id))]
  for(const a of apps)if(!list.some(j=>j.id===a.job))list.push({id:a.job,title:a.title,city:'Архив',closed:true,archived:true})
  return list
 }
 async function syncJobs(){
  if(!allow('recruiter'))return
  busy=true;msg='Загружаем вакансии из Sobes.kz…';render()
  try{
   const feed=demo&&!connected?{jobs:demo.jobs,last:new Date()}:await api('/private/sync',{mode:'ok'})
   if(feed.error||!Array.isArray(feed.jobs))throw Error('Выгрузка недоступна. Сохранена предыдущая версия.')
   const extra=demo&&!connected?jobs.filter(j=>j.manual||j.closed&&!j.archived):await api('/private/vacancies')
   remote=!!feed.remote; jobs=combine(feed.jobs,extra)
   filters=blankFilters()
   msg='Sobes.kz · '+jobs.filter(j=>!j.manual&&!j.archived).length+' вакансий · '+readable(feed.last)
   if(connected)syncBlog()
  }catch{msg='Не удалось обновить вакансии. Сохранена предыдущая выгрузка.'}
  busy=false;render()
 }
 function detail(j:any){
  const list=apps.filter(a=>a.job===job)
  const visible=visibleCandidates(list)
  if(!visible.some(a=>a.id===chosen))chosen=visible[0]?.id||0
  const who=owner(job)
  const picker=allow('super-admin')?'<select id="ts-owner" aria-label="Ответственный за вакансию">'+users.filter(canRecruit).map(u=>'<option value="'+u.id+'" '+(u.id===who?.id?'selected':'')+'>'+h(u.email)+'</option>').join('')+'</select>':h(who?.email)
  return '<div class="vac-tools">'+link('back',icon('ChevronLeft')+' К списку вакансий','ts-back')+
   (j.archived?'':link('editjob:'+h(j.id),icon('Pencil')+(j.manual||allow('editor')?' Редактировать':' Открыть вакансию'),'ts-light edit-job'))+
   '</div><div class="ts-card vac-summary"><div><h2>'+h(j.title)+'</h2><small>'+h(j.city)+' · Отклики · '+list.length+'</small></div>'+statusControl(j)+'<label>Ответственный'+picker+'</label></div>'+
  batchPanel(j,list)+(list.length?candidateToolbar()+'<div id="candidate-results">'+candidateGrid(j,visible)+'</div>':'<div class="ts-card">Здесь пока нет откликов.</div>')
 }
 function candidateGrid(j:any,list:any[]){
  const item=list.find(a=>a.id===chosen)||list[0]
  chosen=item?.id||0
  if(!item)return '<div class="ts-card vac-empty" role="status">Нет откликов по этим условиям. '+link('resetCandidates','Сбросить фильтры')+'</div>'
  return '<div class="ts-grid"><div class="ts-list">'+list.map(a=>link('select:'+a.id,'<div class="ts-row"><span class="ts-avatar">'+h(a.email.slice(0,2).toUpperCase())+'</span><small>'+readable(a.at)+'</small></div><b>'+h(a.email)+'</b><small>'+h(a.title)+'</small><span class="ts-pill '+a.stage+'">'+(a.stage==='new'?'Новый':stages[a.stage])+'</span>',a.id===chosen?'selected':'')).join('')+'</div><div class="ts-card ts-detail"><small>Отклик № '+item.id+' · '+readable(item.at)+'</small><h2>'+h(item.fullName||item.email)+'</h2>'+(item.fullName?'<div>'+icon('Mail')+' '+h(item.email)+'</div>':'')+(item.fullName?'<p>'+h(item.phone)+'</p>':'')+stageTabs(item)+resumePanel(item)+(item.motivation?'<div class="letter-body"><h3>Мотивационное письмо</h3><p>'+h(item.motivation)+'</p></div>':'')+(item.cv?'<h3>Опыт · тестовый профиль</h3><p>'+h(item.cv)+'</p>':'')+(j.closed?'':evidence(item))+'</div></div>'
 }
 function people(){
  return '<div class="ts-row ts-tools"><h2>Роли и доступ</h2>'+link('newuser',icon('Plus')+' Добавить пользователя','ts-main')+'</div><div class="ts-card ts-people">'+users.map(u=>{
   const mine=uid===u.id
   return '<form data-user="'+u.id+'" class="ts-user"><b>'+h(u.email)+'</b>'+checks(u.roles,mine)+(mine?'<small>Это вы</small>':'<button type="submit" class="ts-light">Сохранить</button><button type="button" data-action="delete:'+u.id+'" class="ts-trash" title="Удалить" aria-label="Удалить '+h(u.email)+'">'+icon('Trash2')+'</button>')+'</form>'
  }).join('')+'</div>'
 }
 function checks(selected:string[],disabled=false){
  return Object.entries(roleNames).map(([k,v])=>'<label class="ts-check"><input name="role" type="checkbox" value="'+k+'" '+(selected.includes(k)?'checked ':'')+(disabled?'disabled':'')+'>'+v+'</label>').join('')
 }
 const cover=(p:any)=>typeof p.cover==='string'?p.cover:p.cover?.filename?'/api/media/file/'+encodeURIComponent(p.cover.filename):''
 const byAuthor=(p:any)=>String(p.authorId??p.author?.id??p.author)
 const linked=(a:any)=>posts.filter(p=>byAuthor(p)===String(a.id))
 const photoURL=(a:any)=>cover({cover:a?.photo})
 function avatar(a:any){
  const photo=photoURL(a)
  return photo?'<img class="writer-avatar" alt="" src="'+h(photo)+'">':'<span class="writer-avatar">'+icon('UserRound')+'</span>'
 }
 function authorList(){
  return '<div class="ts-row ts-tools"><h2>Авторы блога</h2>'+link('author:new',icon('Plus')+' Добавить автора','ts-main')+'</div>'+
   '<div class="ts-card writer-list">'+(authors.map(a=>'<div class="writer-row">'+avatar(a)+
    '<div><b>'+h(a.name)+'</b><small>'+h(a.position)+'</small></div><small>Статей и черновиков · '+linked(a).length+'</small>'+
    '<div class="writer-actions"><button type="button" aria-label="Редактировать автора '+h(a.name)+'" data-action="author:'+h(a.id)+'">'+icon('Pencil')+'</button>'+
    '<button type="button" aria-label="Удалить автора '+h(a.name)+'" data-action="removeAuthor:'+h(a.id)+'">'+icon('Trash2')+'</button></div></div>').join('')||
    '<p>Добавь первого автора, чтобы публиковать статьи.</p>')+'</div>'
 }
 function authorForm(key:string,remove:boolean){
  const a=authors.find(row=>String(row.id)===key)
  if(!a&&key!=='new')return
  if(remove){
   const used=linked(a).length
   return openForm('removeAuthor',key,used?'Автор связан со статьями':'Удалить автора?',
    '<p>'+h(a.name)+(used?' · статей и черновиков — '+used+'. Сначала выбери другого автора в этих материалах.':' будет удалён из списка авторов.')+'</p>',
    link('close',used?'Понятно':'Отмена','ts-light')+(used?'':'<button class="ts-danger" type="submit">Удалить</button>'))
  }
  openForm('author',key,a?'Редактировать автора':'Новый автор',
   '<div class="writer-upload">'+avatar(a)+'<label>Фотография<input type="file" name="photo" accept="image/jpeg,image/webp,image/png"><small>JPG, PNG или WebP до 2 МБ</small></label></div>'+
   (photoURL(a)?'<label class="writer-clear"><input type="checkbox" name="clearPhoto"> Убрать фотографию</label>':'')+
   '<label>Имя и фамилия<input required name="name" maxlength="120" value="'+h(a?.name)+'"></label>'+
   '<label>Должность<input required name="position" maxlength="160" value="'+h(a?.position)+'"></label>'+
   '<label>Об авторе<textarea rows="3" name="bio" maxlength="1600">'+h(a?.bio)+'</textarea></label>',
   link('close','Отмена','ts-light')+'<button type="submit" class="ts-main">'+(a?'Сохранить':'Добавить')+'</button>')
 }
 async function uploadImage(file:File,title:string){
  if(file.size>2*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Выбери изображение JPG, PNG или WebP до 2 МБ.')
  if(demo)return new Promise<string>((resolve,reject)=>{
   const reader=new FileReader()
   reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(Error('Ошибка чтения файла.'));reader.readAsDataURL(file)
  })
  const form=new FormData()
  form.set('file',file);form.set('_payload',JSON.stringify({alt:title}))
  return (await api('/api/media',form)).doc.id
 }
 async function writeAuthor(key:string,params:FormData,remove:boolean){
  if(!allow('editor'))throw Error('Нет доступа.')
  const old=authors.find(a=>String(a.id)===key)
  if(!old&&(remove||key!=='new'))throw Error('Автор не найден.')
  const previous={authors,posts}
  if(remove){
   if(linked(old).length)throw Error('Сначала переназначь статьи и черновики.')
   if(!demo)await api('/api/authors/'+key,undefined,'DELETE')
   authors=authors.filter(a=>a!==old)
  }else{
   const val=(name:string)=>String(params.get(name)||'').trim()
   const data:any={name:val('name'),position:val('position'),bio:val('bio')}
   if(!data.name||!data.position)throw Error('Укажи имя и должность.')
   const file=params.get('photo') as File
   if(file?.size)data.photo=await uploadImage(file,data.name)
   else if(params.get('clearPhoto'))data.photo=null
   if(!demo){
    await api('/api/authors'+(old?'/'+key:''),data,old?'PATCH':'POST')
    authors=await all('authors?depth=1&sort=name')
   }else{
    const entry={...old,...data,id:old?.id||'author-'+Date.now().toString(36)}
    authors=old?authors.map(a=>a===old?entry:a):[entry,...authors]
    posts=posts.map(p=>byAuthor(p)===entry.id?{...p,author:data.name}:p)
   }
  }
  if(demo){
   try{save()}catch(e){authors=previous.authors;posts=previous.posts;throw e}
   syncBlog()
  }
  msg=remove?'Автор удалён':old?'Изменения сохранены':'Автор добавлен'
 }
 function content(){
  const cms=demo?'':'<div class="ts-card">'+route('/admin/globals/home','Главная страница и SEO')+route('/admin/collections/posts','Все статьи в Payload')+route('/admin/collections/media','Фотографии и документы')+'</div>'
  return '<div class="ts-row ts-tools"><h2>Статьи блога</h2>'+link('post:new',icon('Plus')+' Добавить статью','ts-main')+'</div><div class="ts-card ts-stories">'+(posts.map(p=>link('post:'+h(p.id),(cover(p)?'<img src="'+h(cover(p))+'" alt="">':'<span class="ts-page">'+icon('BookOpen')+'</span>')+'<span><b>'+h(p.title||'Без заголовка')+'</b><small>'+h(p.category)+' · '+h(typeof p.author==='object'?p.author?.name:p.author)+' · '+readable(p.date||p.updatedAt)+'</small></span><small class="ts-pill '+(p.hiddenFromSite?'clarify':p._status==='published'?'example':'')+'">'+(p.hiddenFromSite?'Скрыто с сайта':p._status==='published'?'Опубликовано':'Черновик')+'</small>'+icon('Pencil'),'ts-story')).join('')||'Здесь будут статьи.')+'</div>'+cms
 }
 let startedOutside=false
 function onBackdrop(e:MouseEvent){
  if(e.target!==dialog)return false
  const r=dialog.getBoundingClientRect()
  return e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom
 }
 dialog.addEventListener('pointerdown',e=>{startedOutside=onBackdrop(e)},{signal})
 dialog.addEventListener('click',e=>{
  if(startedOutside&&onBackdrop(e)&&!busy)dialog.close()
  startedOutside=false
 },{signal})
 function openForm(kind:string,key:string,heading:string,fields:string,buttons:string){
  dialog.className='ts-dialog'
  dialog.innerHTML='<div class="ts-row"><h2>'+heading+'</h2>'+'<button class="ts-close" type="button" data-action="close" aria-label="Закрыть">'+icon('X')+'</button>'+'</div><form data-kind="'+kind+'" data-id="'+h(key)+'">'+fields+'<div class="ts-error" role="alert"></div><div class="ts-actions">'+buttons+'</div></form>'
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
 }
 function newUser(){
  openForm('newuser','','Новый пользователь','<label>Рабочая почта<input name="email" type="email" placeholder="name@space.test" maxlength="180" required autocomplete="off"></label>'+(demo?'':'<label>Временный пароль<input name="password" type="password" minlength="12" required autocomplete="new-password"></label>')+'<fieldset><legend>Роли</legend>'+checks(['recruiter'])+'</fieldset>',link('close','Отмена','ts-light')+'<button type="submit" class="ts-main">Добавить</button>')
 }
 function removeUser(id:string){
  const user=users.find(u=>u.id===Number(id))
  if(!user||user.id===uid)return
  openForm('delete',id,'Удалить пользователя?','<p>Пользователь <b>'+h(user.email)+'</b> потеряет доступ. Его вакансии перейдут к администратору.</p>',link('close','Отмена','ts-light')+'<button type="submit" class="ts-danger">Удалить</button>')
 }
 function seoBlock(kind:string,entry:any,values:any,locked=false){
  const fields=seoFields(values)
  const path=kind==='job'?'/vacancies/'+(entry.id||'…'):'/blog/'+(entry.slug||'…')
  const panels=['','Kk','En'].map((suffix,i)=>{
   const meta=searchMeta(kind,entry,fields,suffix.toUpperCase())
   const attr=locked?' readonly':''
   return '<div class="seo-panel" data-lang="'+suffix+'" '+(i?'hidden':'')+'>'+
     '<label>SEO-заголовок<input name="seoTitle'+suffix+'" value="'+h(fields['seoTitle'+suffix])+'" placeholder="'+h(meta.title)+'"'+attr+'></label>'+
     '<label>Метаописание<textarea rows="3" name="seo'+suffix+'" placeholder="'+h(meta.description)+'"'+attr+'>'+h(fields['seo'+suffix])+'</textarea></label>'+
     '<div class="seo-snippet"><small>job.tele2.kz'+h(path)+'</small><strong>'+h(meta.title)+'</strong><p>'+h(meta.description)+'</p></div>'+
     '<div class="seo-foot"><small>Символов в заголовке и описании <b>'+meta.title.length+' / '+meta.description.length+'</b></small>'+
     (locked?'':link('resetseo','Сбросить поля','ts-back'))+'</div></div>'
  }).join('')
  return '<section class="ts-seo" data-job="'+(kind==='job'?h(entry.id):'')+'"><div class="seo-lang">'+['RU','KK','EN'].map((lang,i)=>link('langseo:'+lang,lang,i?'':'on')).join('')+'</div>'+
    '<small>'+(locked?'Редактировать могут Editor и Super Admin.':'Пустые поля заполняются автоматически. Для KK и EN по умолчанию используется версия RU.')+'</small>'+panels+'</section>'
 }
 function updatePreview(){
  const area=dialog.querySelector<HTMLElement>('.ts-seo')
  if(!area)return
  const values=Object.fromEntries(new FormData(dialog.querySelector('form')!))
  const j=dialog.querySelector('form')?.dataset.kind==='vacancy'?values:jobs.find(j=>j.id===area.dataset.job)
  for(const panel of area.querySelectorAll<HTMLElement>('.seo-panel')){
   const lang=panel.dataset.lang||''
   const calc=(v:any)=>searchMeta(j?'job':'post',j||values,v,lang.toUpperCase())
   const fallback=calc({...values,['seoTitle'+lang]:'',['seo'+lang]:''}),meta=calc(values)
   panel.querySelector('input')!.placeholder=fallback.title
   panel.querySelector('textarea')!.placeholder=fallback.description
   panel.querySelector('strong')!.textContent=meta.title
   panel.querySelector('p')!.textContent=meta.description
   panel.querySelector('b')!.textContent=meta.title.length+' / '+meta.description.length
  }
 }
 dialog.addEventListener('input',updatePreview,{signal})
 function openJobSEO(key:string){
  const j=jobs.find(j=>j.id===key&&!j.archived&&!j.manual)
  if(!j||(!allow('editor')&&!allow('recruiter')))return
  const edit=allow('editor')
  openForm('jobseo',key,'SEO вакансии','<b>'+h(j.title)+' · '+h(j.city)+'</b>'+seoBlock('job',j,jobSEO[key],!edit),
   edit?'<button class="ts-main" type="submit">Сохранить</button>':link('close','Закрыть','ts-light'))
 }
 function fieldsFrom(params:FormData){
  return seoFields(Object.fromEntries(Object.keys(seoFields()).map(k=>[k,params.get(k)])))
 }
 async function saveJobSEO(id:string,params:FormData){
  if(!allow('editor')||!jobs.some(j=>j.id===id&&!j.archived&&!j.manual))throw Error('Нет доступа к SEO этой вакансии.')
  const fields=fieldsFrom(params),old=jobSEO[id]
  if(!demo){
   const result=await api('/api/job-seo'+(old?.id?'/'+old.id:''),{job:id,...fields},old?.id?'PATCH':'POST')
   jobSEO[id]=result.doc
  }else{
   jobSEO[id]=fields
   try{save()}catch(e){if(old)jobSEO[id]=old;else delete jobSEO[id];throw e}
   syncBlog()
  }
  msg='SEO вакансии сохранено'
 }
 function editorJobs(){
  const list=jobs.filter(j=>!j.closed&&!j.manual)
  return '<div class="ts-card seo-list">'+(list.map(j=>link('jobseo:'+h(j.id),'<span>'+h(j.title)+' · '+h(j.city)+'</span>'+icon('Pencil'),'ts-route')).join('')||'Нет активных вакансий из Sobes.kz.')+'</div>'
 }
 let previewURL='',editorScroll=0
 function clearPreview(){
  if(previewURL)URL.revokeObjectURL(previewURL)
  previewURL=''
 }
 dialog.onclose=clearPreview
 signal.addEventListener('abort',clearPreview)
 function previewPost(){
  const form=dialog.querySelector<HTMLFormElement>('form[data-kind=article]')
  if(!form)return
  const params=new FormData(form),val=(k:string)=>String(params.get(k)||'').trim()
  const p=posts.find(p=>String(p.id)===form.dataset.id)||{}
  const author=authors.find(a=>String(a.id)===val('author'))
  const file=params.get('cover') as File
  let photo=cover(p)
  if(file?.size){
   if(file.size>2*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type)){
    form.querySelector('.ts-error')!.textContent='Выбери JPG, PNG или WebP до 2 МБ.'
    return
   }
   previewURL=URL.createObjectURL(file)
   photo=previewURL
  }
  const body=val('body'),title=val('title')||'Без заголовка'
  const view=document.createElement('section')
  view.className='story-preview'
  view.innerHTML='<div class="preview-bar">'+link('editPost',icon('ChevronLeft')+' К редактированию','ts-light')+'<b>Предпросмотр</b></div>'+
   '<h1>'+h(title)+'</h1><div class="meta">'+[val('category'),author?.name,new Date(p.date||Date.now()).toLocaleDateString('ru-RU'),Math.max(1,Math.ceil(body.split(/\s+/).length/180))+' мин'].filter(Boolean).map(h).join(' · ')+'</div>'+
   '<p><b>'+h(val('intro'))+'</b></p>'+(photo?'<img class="storyPhoto" src="'+h(photo)+'" alt="">':'')+
   '<article>'+storyText(body,h)+'</article><div class="line">'+val('tags').split(',').map(x=>x.trim()).filter(Boolean).map(x=>'<span class="tag soft">'+h(x)+'</span>').join('')+'</div>'+
   (author?'<div class="preview-bio">'+(photoURL(author)?'<img src="'+h(photoURL(author))+'" alt="">':'')+'<div><b>'+h(author.name)+'</b><small>'+h(author.position)+'</small></div></div><p>'+h(author.bio)+'</p>':'')
  editorScroll=dialog.scrollTop
  dialog.classList.add('previewing')
  dialog.append(view)
  dialog.scrollTop=0
  view.querySelector('button')?.focus({preventScroll:true})
 }
 function backToEditor(){
  clearPreview()
  dialog.querySelector('.story-preview')?.remove()
  dialog.classList.remove('previewing')
  dialog.scrollTop=editorScroll
  dialog.querySelector<HTMLButtonElement>('.story-preview-btn')?.focus({preventScroll:true})
 }
 dialog.addEventListener('cancel',e=>{
  if(dialog.classList.contains('previewing')){e.preventDefault();backToEditor()}
 },{signal})
 async function togglePost(){
  const form=dialog.querySelector<HTMLFormElement>('form[data-kind=article]')
  const p=posts.find(p=>String(p.id)===form?.dataset.id)
  if(!form||!p||p._status!=='published'||busy)return
  const button=form.querySelector<HTMLButtonElement>('.story-visibility')!
  const previous=p.hiddenFromSite,hiddenFromSite=!previous
  busy=true;button.disabled=true
  try{
   if(!demo)await api('/api/posts/'+p.id,{hiddenFromSite,_status:'published'},'PATCH')
   p.hiddenFromSite=hiddenFromSite
   if(demo){save();syncBlog()}
   button.textContent=hiddenFromSite?'Показать на сайте':'Скрыть с сайта'
   msg=hiddenFromSite?'Статья скрыта с сайта':'Статья снова видна на сайте'
   let notice=form.querySelector<HTMLElement>('.visibility-msg')
   if(!notice){
    notice=document.createElement('div')
    notice.className='visibility-msg';notice.setAttribute('role','status')
    form.querySelector('.ts-actions')!.prepend(notice)
   }
   notice.textContent=msg
   form.querySelector('.ts-error')!.textContent=''
  }catch(e:any){p.hiddenFromSite=previous;form.querySelector('.ts-error')!.textContent=e.message}
  finally{busy=false;button.disabled=false;render()}
 }
 function article(key:string){
  if(!authors.length){msg='Сначала добавь автора в разделе «Авторы».';render();return}
  const p=posts.find(p=>String(p.id)===key)||{}
  const author=String(p.authorId||p.author?.id||p.author||authors.find(a=>a.name==='Редакция Tele2 Space')?.id||'')
  const options=authors.map(a=>'<option value="'+h(a.id)+'" '+(String(a.id)===author?'selected':'')+'>'+h(a.name)+'</option>').join('')
  openForm('article',key,key==='new'?'Новая статья':'Редактировать статью',
    '<label>Заголовок<input name="title" required maxlength="180" value="'+h(p.title)+'"></label>'+
    '<div class="ts-pair"><label>Автор<select required name="author">'+options+'</select></label><label>Категория<input required name="category" value="'+h(p.category||'Карьерные истории')+'" maxlength="80"></label></div>'+
    '<label>Анонс<textarea name="intro" required rows="2" maxlength="700">'+h(p.intro)+'</textarea></label>'+
    '<label>Текст статьи<textarea name="body" required rows="6" maxlength="60000" placeholder="Начни подзаголовок с ## ">'+h(p.body)+'</textarea></label>'+
    '<label>Теги через запятую<input name="tags" maxlength="250" value="'+h(p.tags)+'"></label>'+
    '<label>'+(cover(p)?'Заменить обложку':'Обложка')+' · JPG, PNG или WebP до 2 МБ<input name="cover" type="file" accept="image/png,image/jpeg,image/webp"></label>'+
    '<details class="seo-story"><summary>SEO статьи</summary>'+seoBlock('post',p,p)+'</details>',
    link('previewPost',icon('Eye')+' Предпросмотр','ts-light story-preview-btn')+
    (p._status==='published'?link('togglePost',p.hiddenFromSite?'Показать на сайте':'Скрыть с сайта','ts-light story-visibility'):'<button class="ts-light" type="submit" value="draft" formnovalidate>Сохранить черновик</button>')+'<button class="ts-main" type="submit" value="published">'+(p._status==='published'?'Сохранить изменения':'Опубликовать')+'</button>')
 }
 function render(){
  const tabs=Object.keys(names).filter(k=>k==='inbox'?allow('recruiter')||allow('editor'):allow(k==='content'||k==='authors'?'editor':'super-admin'))
  if(!tabs.includes(active))active=tabs[0]
  app.innerHTML='<div class="ts"><div class="ts-side"><div class="ts-brand"><div class="ts-logo">'+logo+'</div>'+theme.button()+'</div><div class="ts-nav">'+tabs.map(k=>link('nav:'+k,icon(marks[k])+names[k],active===k?'on':'')).join('')+'</div>'+(demo?'':'<div class="ts-foot"><a href="/admin/logout">'+icon('LogOut')+' Выйти</a></div>')+'</div><div class="ts-body"><div class="ts-row ts-top"><h1>'+names[active]+'</h1>'+profile()+'</div><div role="status" class="ts-msg">'+h(msg)+'</div>'+(busy?'<div class="ts-card">'+(msg?'Сопоставляем навыки с требованиями вакансии…':'Загружаем…')+'</div>':active==='inbox'?(allow('recruiter')?inbox():editorJobs()):active==='users'?people():active==='authors'?authorList():content())+'</div></div>'
 }
 async function liveData(){
  const [feed,extra,entries]=await Promise.all([api('/open/catalog'),api('/private/vacancies'),api('/private/applications')])
  apps=[...entries,...apps.filter(a=>!a.live)]
  remote=!!feed.remote; jobs=combine(feed.jobs,extra)
 }
 async function load(){
  msg=''
  if(connected&&allow('recruiter')&&active==='inbox'){
   busy=true;render()
   try{await liveData()}catch{msg='Не удалось получить обновления.'}
   busy=false
  }
  if(connected&&active==='inbox'&&!allow('recruiter')){
   try{jobs=(await api('/open/catalog')).jobs}catch{jobs=[];msg='Не удалось загрузить вакансии.'}
  }
  if(!demo){
   busy=true;render()
   try{
    const me=(await api('/api/users/me')).user
    uid=me.id;email=me.email;roles=me.roles
    if(active==='inbox'){
     const entries=await all('job-seo?depth=0')
     jobSEO=Object.fromEntries(entries.map(x=>[x.job,x]))
    }
    if(active==='inbox'&&allow('recruiter')){
     const [feed,entries,directory,assignments,manual]=await Promise.all([api('/open/catalog'),api('/private/applications'),api('/desk/directory'),all('owners?depth=0'),api('/private/vacancies')])
     apps=entries;users=directory.staff;defaultOwner=directory.defaultOwner;owners=assignments
     remote=!!feed.remote; jobs=combine(feed.jobs,manual)
    }else if(active==='inbox'&&allow('editor'))jobs=(await api('/open/catalog')).jobs
    if(active==='users')users=await all('users?depth=0&sort=id')
    if(active==='content'||active==='authors'){
     posts=await all('posts?draft=true&depth=1&sort=-updatedAt')
     authors=await all('authors?depth=1&sort=name')

    }
   }catch(e:any){msg=e.message;apps=[];users=[];jobs=[];posts=[]}
   busy=false
  }
  render()
 }
 async function act(action:string){
  if(busy)return
  msg=''
  const [what,key]=action.split(':')
  const item=apps.find(a=>a.id===chosen)
  if(what==='nav'){active=key;job='';chosen=0;return load()}
  if(what==='view'&&demo){
   uid=Number(key);roles=users.find(u=>u.id===uid).roles
   active=allow('recruiter')?'inbox':'content';job='';scope='mine';filters=blankFilters();chosen=0;analyses={};for(const key of Object.keys(batches))delete batches[key]
   return load()
  }
  if(what==='close'){dialog.close();return}
  if(what==='newuser'&&allow('super-admin'))return newUser()
  if(what==='delete'&&allow('super-admin'))return removeUser(key)
  if((what==='author'||what==='removeAuthor')&&allow('editor'))return authorForm(key,what==='removeAuthor')
  if(what==='post'&&allow('editor'))return article(key)
  if(what==='previewPost'&&allow('editor'))return previewPost()
  if(what==='editPost'&&allow('editor'))return backToEditor()
  if(what==='togglePost'&&allow('editor'))return togglePost()
  if(what==='jobseo')return openJobSEO(key)
  if(what==='langseo'){
   for(const button of dialog.querySelectorAll<HTMLElement>('.seo-lang button'))button.classList.toggle('on',button.textContent===key)
   for(const panel of dialog.querySelectorAll<HTMLElement>('.seo-panel'))panel.hidden=(panel.dataset.lang||'RU').toUpperCase()!==key
   return
  }
  if(what==='resetseo'&&allow('editor')){
   for(const el of dialog.querySelectorAll<HTMLInputElement>('.seo-panel:not([hidden]) input,.seo-panel:not([hidden]) textarea'))el.value=''
   updatePreview();return
  }
  if(what==='scope'){scope=key;job='';filters=blankFilters()}
  if(what==='clearfilters')filters=blankFilters()
  if(what==='addjob')return openVacancy('new')
  if(what==='editjob')return openVacancy(key)
  if(what==='syncjobs')return syncJobs()
  if(what==='reviewall')return reviewAll()
  if(what==='inspect'&&allow('recruiter')&&apps.some(a=>a.job===job&&a.id===Number(key))){
   candidates.query='';candidates.stage=''
   chosen=Number(key);render()
   app.querySelector?.('.ts-detail')?.scrollIntoView({block:'start',behavior:'smooth'})
   return
  }
  if(what==='select')chosen=Number(key)
  if(what==='job'){job=key;chosen=0;candidates=defaultCandidates();ranking='best'}
  if(what==='resetCandidates'){candidates=defaultCandidates();chosen=0}
  if(what==='back')job=''
  busy=true
  try{
   if(what==='status')await changeStatus(key)
   if(what==='owner'&&allow('super-admin')){
    const staff=Number(key),existing=owners.find(o=>o.job===job)
    if(!users.some(u=>u.id===staff&&canRecruit(u)))throw Error('Выбери действующего рекрутера.')
    const doc=demo?{job,staff}:(await api('/api/owners'+(existing?'/'+existing.id:''),{job,staff},existing?'PATCH':'POST')).doc
    owners=owners.filter(o=>o.job!==job).concat(doc);scope=staff===uid?'mine':'others';save();msg='Ответственный изменён'
   }
   if(what==='review'&&item?.cv)await reviewOne(item)
   if(what==='stage'&&allow('recruiter')&&item&&item.job===job&&Object.hasOwn(stages,key)&&item.stage!==key){
    if(!demo||item.live)await api('/private/stage',{id:item.id,stage:key})
    const old=item.stage;item.stage=key
    if(demo&&!item.live)try{save()}catch(e){item.stage=old;throw e}
    msg='Этап изменён'
   }
  }catch(e:any){msg=e.message}
  busy=false;render()
 }
 async function writeStory(params:FormData,key:string,status:string){
  const val=(field:string)=>String(params.get(field)||'').trim()
  const title=val('title'),intro=val('intro'),body=val('body'),category=val('category'),tags=val('tags')
  const author=authors.find(a=>String(a.id)===val('author'))
  if(!title)throw Error('Укажи заголовок статьи.')
  if(!author||!category)throw Error('Укажи автора и категорию.')
  if(status==='published'&&(!intro||!body))throw Error('Для публикации нужны анонс и текст.')
  const old=posts.find(p=>String(p.id)===key)
  const slug=old?.slug||'story-'+Date.now().toString(36)
  const date=old?._status==='published'&&old.date?old.date:new Date().toISOString()
  const data:any={...fieldsFrom(params),hiddenFromSite:!!old?.hiddenFromSite,title,slug,intro,body,category,tags,date,author:author.id,_status:status}
  const file=params.get('cover') as File
  if(file?.size)data.cover=await uploadImage(file,title)
  if(!demo){
   await api('/api/posts'+(old?'/'+old.id:'')+(status==='draft'?'?draft=true':''),data,old?'PATCH':'POST')
   posts=await all('posts?draft=true&depth=1&sort=-updatedAt')
  }else{
   const record={...old,...data,author:author.name,authorId:author.id,id:old?.id||slug,changed:true}
   const previous=posts
   posts=[record,...posts.filter(p=>p.id!==record.id)]
   try{save()}catch(e){posts=previous;throw e}
   if(status==='published')syncBlog()
  }
  msg=old?.hiddenFromSite?'Изменения сохранены. Статья скрыта с сайта.':status==='published'?(demo&&!localPair?'Статья опубликована в локальном списке':'Статья опубликована'):'Черновик сохранён'
 }
 function syncBlog(){
  if(!localPair)return
  const frame=document.createElement('iframe')
  frame.hidden=true;frame.title='Обновление сайта'
  const host='http://127.0.0.1:4177'
  const publishedAuthors=authors.filter(a=>linked(a).some(p=>p._status==='published'&&!p.hiddenFromSite))
  const hidden=posts.filter(p=>p.hiddenFromSite&&p.id==='story1').map(p=>p.id)
  const changed=posts.filter(p=>p.changed&&p._status==='published'&&!p.hiddenFromSite)
  const done=()=>{window.removeEventListener('message',ack);frame.remove();clearTimeout(timer)}
  const warn=()=>{done();msg='Изменения сохранены в панели. Открой локальный сайт и повтори сохранение.';render()}
  const ack=(ev:MessageEvent)=>{
   if(ev.origin!==host||ev.source!==frame.contentWindow)return
   if(ev.data==='blog:saved')done()
   if(ev.data==='blog:error')warn()
  }
  const timer=setTimeout(warn,8000)
  window.addEventListener('message',ack,{signal})
  frame.onload=()=>frame.contentWindow?.postMessage({type:'blog:publish',posts:changed,hidden,authors:publishedAuthors,jobSEO},host)
  frame.src=host+'/#receive-blog'
  document.body.append(frame)
 }
 const localPair=!!demo&&location.origin==='http://127.0.0.1:4178'
 async function submit(e:any){
  e.preventDefault()
  if(busy)return
  const f=e.target,params=new FormData(f),kind=f.dataset.kind||'roles',id=Number(f.dataset.user||f.dataset.id)
  const next=params.getAll('role').map(String).filter(r=>Object.hasOwn(roleNames,r))
  busy=true
  try{
   if(kind==='vacancy'){
    await writeVacancy(f.dataset.id,params)
   }else if(kind==='jobseo'){
    await saveJobSEO(f.dataset.id,params)
   }else if(kind==='author'||kind==='removeAuthor'){
    await writeAuthor(f.dataset.id,params,kind==='removeAuthor')
   }else if(kind==='article'){
    if(!allow('editor'))throw Error('Нет доступа.')
    await writeStory(params,f.dataset.id,e.submitter?.value==='draft'?'draft':'published')
   }else{
    if(!allow('super-admin')||id===uid)throw Error('Нельзя изменить собственный доступ.')
    if(kind!=='delete'&&!next.length)throw Error('Выбери хотя бы одну роль.')
    if(kind==='newuser'){
     const email=String(params.get('email')||'').trim().toLowerCase()
     if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))throw Error('Проверь адрес почты.')
     if(users.some(u=>u.email.toLowerCase()===email))throw Error('Сотрудник с такой почтой уже есть.')
     const person=demo?{id:Date.now(),email,roles:next}:(await api('/api/users',{email,password:params.get('password'),roles:next})).doc
     users=[...users,person];msg='Пользователь добавлен'
    }else if(kind==='delete'){
     if(!demo)await api('/api/users/'+id,undefined,'DELETE')
     users=users.filter(u=>u.id!==id);msg='Пользователь удалён'
    }else{
     if(!demo)await api('/api/users/'+id,{roles:next},'PATCH')
     users=users.map(u=>u.id===id?{...u,roles:next}:u);msg='Роли сохранены'
    }
    if(demo&&kind!=='newuser'&&!users.some(u=>u.id===id&&canRecruit(u)))owners=owners.map(o=>o.staff===id?{...o,staff:defaultOwner}:o)
    save()
   }
   if(dialog.open)dialog.close()
  }catch(err:any){
   if(dialog.open){dialog.querySelector('.ts-error')!.textContent=err.message;busy=false;return}
   msg=err.message
  }
  busy=false;render()
 }
 const click=(e:any)=>{const b=e.target.closest('[data-action]');if(b?.dataset.action==='theme')theme.toggle();else if(b)void act(b.dataset.action)}
 for(const area of [app,dialog]){
  area.addEventListener('click',click,{signal})
  area.addEventListener('submit',submit,{signal})
 }
 app.addEventListener('change',(e:any)=>{
  if(e.target.id==='review-order'){
   ranking=e.target.value
   render()
   app.querySelector?.<HTMLElement>('#review-order')?.focus({preventScroll:true})
  }
  if(['ts-view','ts-owner','ts-status'].includes(e.target.id))void act(e.target.id.slice(3)+':'+e.target.value)},{signal})
 if(!demo||connected){
  let polling=false
  const refresh=async()=>{
   if(polling||signal.aborted||busy||document.activeElement?.closest('.candidate-tools')||dialog.open||document.hidden||!allow('recruiter')||active!=='inbox')return
   polling=true
   const before=JSON.stringify(apps)
   try{
    const entries=await api('/private/applications')
    if(busy||dialog.open||!allow('recruiter')||active!=='inbox')return
    if(signal.aborted||before!==JSON.stringify(apps))return
    const next=demo?[...entries,...apps.filter(a=>!a.live)]:entries
    if(before!==JSON.stringify(next)){
     for(const id of Object.keys(batches))if(next.some(a=>a.job===id&&!apps.some(old=>old.id===a.id)))delete batches[id]
     apps=next
     render()
    }
   }catch{
    if(!signal.aborted&&!busy&&active==='inbox'){
     const status=app.querySelector('.ts-msg')
     if(status)status.textContent='Отклики не обновились. Повторим автоматически.'
    }
   }finally{polling=false}
  }
  window.addEventListener('focus',refresh,{signal})
  document.addEventListener('visibilitychange',refresh,{signal})
  const timer=setInterval(refresh,5000)
  signal.addEventListener('abort',()=>clearInterval(timer))
 }
 void load()
 return ()=>{abort.abort();dialog?.close()}
}
