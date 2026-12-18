import {storyText,benefitsHTML,companyHTML} from '../content/layout'
import {mountTheme} from './theme'
import {seoFields,searchMeta} from '../content/seo'
export type Content={catalog?:Catalog|null,jobSEO?:Record<string,any>,home:Record<string,any>,posts:any[],authors:any[]}
import {parseCatalog,type Catalog,type Job} from '../content/catalog'
type Demo={assets:Record<string,string>,jobs:Job[],match:Record<string,string[]>}
export function mountPortal(initial:Content,copy:any,icons:any,demo?:Demo){
const abort=new AbortController(),signal=abort.signal
const theme=mountTheme(signal)
const $=(s:string)=>document.querySelector(s) as any,app=$('#app'),modal=$('#modal') as HTMLDialogElement
const asset=(name:string)=>demo?.assets['/'+name]||'/'+name
const mediaURL=(path:string)=>demo?.assets[path]||path||''
const D:any={...initial,jobs:demo?.jobs||initial.catalog?.jobs||[],sync:initial.catalog||{last:new Date(),error:''}}
let lang='RU',page='home',id='',pageNo=1,sortBy='date',picked:string[]=[],timer:any,book:string[]=[]
const types=['IT','Tech','Back Office','Front Line']
const fresh=():Record<string,string>=>({q:'',dir:'',cat:'',city:'',type:'',format:'',exp:''})
let filter=fresh()
const store=(key:string,value:any)=>{try{localStorage.setItem('space7-'+key,JSON.stringify(value))}catch{}}
const load=(key:string,def:any)=>{try{return JSON.parse(localStorage.getItem('space7-'+key)||'null')??def}catch{return def}}
// Only the paired loopback previews exchange published articles and SEO. No staff records or drafts.
if(demo&&location.origin==='http://127.0.0.1:4177'){
 const source='http://127.0.0.1:4178',key='space7-local-posts-v7',jobKey='space7-job-seo-v7'
 function safeSEO(map:any){
  return Object.fromEntries(D.jobs.filter(j=>map?.[j.id]).map(j=>[j.id,seoFields(map[j.id])]))
 }
 const hiddenKey='space7-hidden-seed-v7'
 const authorKey='space7-local-authors-v7'
 function safeAuthors(rows:any){
  if(!Array.isArray(rows))return initial.authors
  return rows.filter(a=>a&&/^[a-z0-9-]+$/i.test(a.id)&&a.name).map(a=>({
   id:String(a.id),name:String(a.name),position:String(a.position||''),bio:String(a.bio||''),
   photo:/^data:image\/(png|webp|jpeg);base64,[a-zA-Z0-9+/=]+$/.test(a.photo)?a.photo:''
  }))
 }
 function safePosts(list:any[],authors:any[]){
  if(!Array.isArray(list))throw Error()
  return list.filter(p=>p&&p._status==='published'&&/^([a-z0-9-]+)$/.test(p.slug)&&/^[a-z0-9-]+$/i.test(p.id)&&authors.some(a=>a.id===p.authorId))
   .map(p=>({
    ...seoFields(p),title:String(p.title),body:String(p.body),intro:String(p.intro),category:String(p.category),tags:String(p.tags||''),
    slug:String(p.slug),id:String(p.id),authorId:p.authorId,author:authors.find(a=>a.id===p.authorId).name,date:/^\d{13}$/.test(String(p.date))?Number(p.date):String(p.date),
    cover:/^data:image\/(png|webp|jpeg);base64,[a-zA-Z0-9+/=]+$/.test(p.cover)?p.cover:'',_status:'published'
   }))
 }
 if(location.hash==='#receive-blog'&&window.parent!==window){
  window.addEventListener('message',e=>{
   if(e.origin!==source||e.source!==window.parent||e.data?.type!=='blog:publish')return
   try{const authors=safeAuthors(e.data.authors);localStorage.setItem(authorKey,JSON.stringify(authors));localStorage.setItem(jobKey,JSON.stringify(safeSEO(e.data.jobSEO)));localStorage.setItem(hiddenKey,JSON.stringify(e.data.hidden?.includes('story1')?['story1']:[]));localStorage.setItem(key,JSON.stringify(safePosts(e.data.posts,authors)));localStorage.setItem('space7-reload-catalog',String(Date.now()));window.parent.postMessage('blog:saved',source)}
   catch{window.parent.postMessage('blog:error',source)}
  },{signal})
  return ()=>abort.abort()
 }
 function refreshPosts(){
  D.jobSEO=safeSEO(load('job-seo-v7',{}))
  D.authors=safeAuthors(load('local-authors-v7',null))
  const fresh=safePosts(load('local-posts-v7',[]),D.authors)
  for(const p of fresh)if(p.id==='story1'&&p.cover.startsWith('data:image/webp;base64,UklGRqTRAQBXRUJQVlA4IJjRAQBQEQmdASpiBHoFPj0ejEUi'))p.cover='/story.webp'
  const hidden=load('hidden-seed-v7',[])
  D.posts=[...fresh,...initial.posts.filter(p=>!hidden.includes(p.id)&&!fresh.some(x=>x.id===p.id||x.slug===p.slug))].map(p=>({...p,author:D.authors.find(a=>a.id===p.authorId)?.name||p.author}))
 }
 refreshPosts()
 window.addEventListener('storage',e=>{
  if(e.key!==key&&e.key!==jobKey&&e.key!==authorKey&&e.key!==hiddenKey)return
  refreshPosts()
  if(['home','post','blog','author','job'].includes(page))render()
 },{signal})
}
lang=load('lang','RU');book=load('saved',[])
const h=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const I=(k,n=20)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+(icons[k]||[]).map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
const logo='<a class="logo" href="#home" aria-label="Tele2"><span class="wordmark"><img src="data:image/png;base64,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" alt="Tele2"></span></a>' 
const t=(ru,kk,en)=>lang==='KK'?kk:lang==='EN'?en:ru
const dirs=()=>[t('IT и Data','IT және Data','IT & Data'),t('Сеть и технологии','Желі және технология','Network & Tech'),t('Бэк-офис','Бэк-офис','Back Office'),t('Клиентский сервис','Клиенттерге қызмет','Customer Care')]
const nav=()=>({home:t('Главная','Басты бет','Home'),jobs:t('Вакансии','Бос орындар','Vacancies'),about:t('О компании','Компания туралы','About us'),blog:t('Блог','Блог','Blog')})
const allJobs=()=>t('Все вакансии','Барлық бос орындар','All vacancies')
const btn=(label,act,cl='dark',icon='')=>'<button type="button" class="btn '+cl+'" data-do="'+act+'">'+(icon?I(icon):'')+label+'</button>'
const cleanPaths=!!location.pathname&&location.pathname!=='/preview'&&(!demo||location.origin==='http://127.0.0.1:4177')
function siteLinks(html:string){
 if(!cleanPaths)return html
 return html.replace(/href="#([a-z0-9/-]+)"/gi,(_,key)=>{
  const path=key==='home'?'/':key==='about'&&!demo?'/about':key==='jobs'?'/vacancies':key==='blog'?'/blog':
   key.startsWith('job/')?'/vacancies/'+key.slice(4):key.startsWith('post/')?'/blog/'+key.slice(5):
   key==='subscribe'?'#subscribe':'/#'+key
  return 'href="'+path+'"'
 })
}
const link=(label,href,cl='dark')=>'<a class="btn '+cl+'" href="#'+href+'">'+label+'</a>'
const jobBy=k=>D.jobs.find(j=>j.id===k),postBy=k=>D.posts.find(p=>p.id===k||p.slug===k),openJobs=()=>D.jobs as Job[]
function toast(s){clearTimeout(timer);$('#toast').textContent=s;$('#toast').classList.add('on');timer=setTimeout(()=>$('#toast').classList.remove('on'),3700)}
function pop(html:string,large=false){
 modal.className=large?'wide':'';modal.innerHTML='<button type="button" class="close" data-do="close" aria-label="Закрыть">'+I('X')+'</button>'+siteLinks(html)+'<p class="err" role="alert"></p>'
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function error(e){if(modal.open){$('.err').textContent=e.message;$('.err').scrollIntoView({block:'nearest'})}else toast(e.message)}
function header(){
 const links=Object.entries(nav()).map(([k,v])=>'<a class="'+(page===k||page==='job'&&k==='jobs'||page==='post'&&k==='blog'?'active':'')+'" href="#'+k+'">'+v+'</a>').join('')
 return '<header><div class="wrap line">'+logo+'<nav>'+links+'</nav><div class="grow"></div><button data-do="lang" class="lang">'+I('Globe',18)+lang+I('ChevronDown',15)+'</button>'+theme.button(lang)+'<a class="account" aria-label="'+notifyLabel()+'" href="#subscribe">'+bell+'<span>'+notifyLabel()+'</span></a><button data-do="menu" class="burger" aria-label="Меню">'+I('Menu',25)+'</button></div></header>'
}
function footer(){return '<footer><div class="wrap line">'+logo+'<a href="https://www.instagram.com/tele2space/" target="_blank" rel="noopener">@tele2space</a><a href="https://www.instagram.com/altel.digital/" target="_blank" rel="noopener">@altel.digital</a><a href="https://tele2.kz/" target="_blank" rel="noopener">Tele2 Kazakhstan</a></div></footer>'}
const aiBtn=()=>btn(t('Умный подбор','Ақылды іріктеу','Smart match'),'match','ai','Sparkles')
function home(){
 
 return `<div class="hero"><div class="wrap heroInner">
 ${heroHTML(D.home)}
 </div></div>
 <section class="wrap dirs"><h2>${t('Выбери своё направление','Өз бағытыңды таңда','Find your team')}</h2><div class="grid">${dirs().map((d,i)=>`<a class="tile c${i}" href="#jobs/${i}"><h3>${d}</h3><div>${qty(openJobs().filter(j=>j.dir===i).length)}</div><img src="${asset(i+'.webp')}" alt=""></a>`).join('')}</div></section>
 <section class="wrap">${warning()}<div class="line spread"><h2>${t('Открытые вакансии','Бос орындар','Open roles')}</h2>${link(allJobs(),'jobs','soft')}</div>${openJobs().slice(0,3).map(jobRow).join('')}</section>
 <section class="wrap"><div class="banner"><h2>${t('Территория возможностей','Мүмкіндіктер кеңістігі','Space to grow')}</h2><p>${h(D.home.evp)}</p>${link(nav().about,'about')}<img loading="lazy" src="${asset('opportunities.webp')}" alt=""></div></section>
 <section class="wrap"><h2>${t('Что мы предлагаем','Біз не ұсынамыз','Benefits')}</h2>${benefitsHTML(D.home.benefits,t)}</section>
 ${D.posts.length?'<section class="wrap"><h2>'+nav().blog+' Tele2 Space</h2>'+featureStory(D.posts[0])+'</section>':''}`
}
function qty(n){return n+' '+t(n%100>=11&&n%100<=14?'вакансий':n%10===1?'вакансия':[2,3,4].includes(n%10)?'вакансии':'вакансий','бос орын',n===1?'job':'jobs')}
const arrow='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>'
function jobRow(j){
 const facts=[j.salary,j.skills,j.exp].filter(Boolean).map(h).join(' · ')
 const terms=[employment()[j.type],formats()[j.format]].filter(Boolean).map(h).join(' · ')
 return '<a class="row jobinfo" href="#job/'+h(j.id)+'"><div><div class="meta">'+(j.city?I('MapPin',16)+h(j.city):'')+'</div><h3>'+h(j.title)+'</h3><p>'+facts+'</p><small>'+terms+'</small></div><span class="row-arrow">'+arrow+'</span></a>'
}
function select(name,options,val,first=''){return '<div class="select"><select name="'+name+'" aria-label="'+h(first||name)+'">'+(first?'<option value="">'+h(first)+'</option>':'')+Object.entries(options).map(([i,v])=>'<option value="'+h(i)+'" '+(String(val)===i?'selected':'')+'>'+h(v)+'</option>').join('')+'</select>'+I('ChevronDown',18)+'</div>'}
const empty=s=>'<div class="empty">'+h(s)+'</div>'
const section=(title,html)=>'<section class="wrap inner"><h1>'+title+'</h1>'+html+'</section>'
function jobs(){
 const available=(k:string,opts:any)=>Object.fromEntries(Object.entries(opts).filter(([key])=>openJobs().some(j=>j[k]===key)))
 const a=openJobs(),uniq=(k:keyof Job)=>Object.fromEntries([...new Set(a.map(j=>j[k]).filter(Boolean))].map(x=>[x,x]))
 return section(nav().jobs,warning()+`<div id="filters"><label class="search">${I('Search')}<input placeholder="${t('Название или навык','Атауы немесе дағды','Job title or skill')}" name="q" value="${h(filter.q)}"></label>
 ${select('dir',dirs(),filter.dir,t('Направление','Бағыт','Team'))}${select('city',uniq('city'),filter.city,t('Город','Қала','City'))}${aiBtn()}
 ${select('exp',uniq('exp'),filter.exp,t('Опыт работы','Жұмыс тәжірибесі','Experience'))}${select('type',available('type',employment()),filter.type,t('Занятость','Жұмыспен қамту','Employment'))}${a.some(j=>j.format)?select('format',available('format',formats()),filter.format,t('Формат работы','Жұмыс форматы','Workplace')):''}${select('cat',types,filter.cat,t('Категория','Санат','Category'))}</div>
 <div id="results"></div>`)
}
function results(){
 const a=openJobs().filter(j=>['dir','city','exp','type','format','cat'].every(k=>!filter[k]||j[k==='cat'?'dir':k]==filter[k])&&filter.q.toLowerCase().trim().split(/\s+/).every(q=>[j.title,j.body,j.skills,j.city].join(' ').toLowerCase().includes(q)))
 a.sort((a,b)=>sortBy==='name'?a.title.localeCompare(b.title,'ru'):(b.date||'').localeCompare(a.date||''))
 const pages=Math.ceil(a.length/6);pageNo=Math.max(1,Math.min(pages,pageNo))
 const controls=`<div class="line spread">
  <b>${qty(a.length)}</b>
  <div class="line result-actions">
   ${select('sort',{date:t('Сначала новые','Алдымен жаңалары','Newest first'),name:t('По названию','Атауы бойынша','By title')},sortBy)}
   ${btn(t('Сбросить','Тазарту','Reset'),'reset','plain')}
   ${btn(bell+notifyLabel(),'subscribe','subscribe-action')}
  </div>
 </div>`
 $('#results').innerHTML=siteLinks((filter.dir!==''?'<p class="summary">'+h(copy.dirs[filter.dir])+'</p>':'')+controls+(a.slice((pageNo-1)*6,pageNo*6).map(jobRow).join('')||empty(t('Вакансий не нашлось. Измени фильтры или попробуй другой запрос.','Бос орындар табылмады. Сүзгілерді өзгерт.','No jobs found. Try different filters.')))+(pages>1?'<div class="line pager">'+Array.from({length:pages},(_,i)=>btn(i+1,'num:'+(i+1),pageNo===i+1?'dark':'soft')).join('')+'</div>':''))
}
function detail(j:Job){
 const apply=btn(t('Откликнуться','Өтінім беру','Apply'),'apply:'+j.id,'dark','Mail')
 const sobes=j.url==='https://tele2.sobes.kz/vacancy/'+j.id
  ? '<a class="btn soft" data-sobes href="'+h(j.url)+'" target="_blank" rel="noopener noreferrer">'+t('Откликнуться на Sobes','Sobes арқылы өтінім беру','Apply on Sobes')+' '+I('ExternalLink',18)+'</a>'
  : ''
 return `<section class="wrap inner narrow">${link(I('ChevronLeft')+nav().jobs,'jobs','plain')}<h1>${h(j.title)}</h1><div class="meta">${j.dir<0?'':'<span class="tag c'+j.dir+'">'+types[j.dir]+'</span>'}${j.city?'<span class="place">'+I('MapPin',16)+' '+h(j.city)+'</span>':''}${jobMeta(j)}</div>
 ${j.body?'<h3>'+t('Описание вакансии','Вакансия сипаттамасы','Job description')+'</h3><p class="pre">'+h(j.body)+'</p>':''}
 ${j.skills?'<h3>'+t('Какие навыки нужны','Қажетті дағдылар','Skills')+'</h3><div class="line">'+j.skills.split(/[,;\n]/).map(s=>s.trim()).filter(Boolean).map(s=>'<span class="tag soft">'+h(s)+'</span>').join('')+'</div>':''}
 ${j.conditions?'<h3>'+t('Условия','Шарттар','Conditions')+'</h3><p class="pre">'+h(j.conditions)+'</p>':''}
  <h3>${nav().about}</h3><p>${h(copy.about)}</p>
 <div class="line apply-actions">${apply}${sobes}</div></section>`
}
function about(){
 return companyHTML(D.home,copy,asset,t)
}
function articleCard(p){
 const minutes=Math.ceil(p.body.split(/\s+/).length/180)
 return '<a class="article" href="#post/'+h(p.slug)+'">'+cover(p)+'<div><h3>'+h(p.title)+'</h3><small class="writer">'+h(p.author)+'</small><small>'+h(p.category)+' · '+date(p.date)+' · '+minutes+' '+t('мин','мин','min')+'</small></div></a>'
}
const portrait=a=>a.photo?'<img class="author-photo" src="'+h(mediaURL(a.photo))+'" alt="'+h(a.name)+'">':''
function authorLink(p,withPhoto=true){
 const a=D.authors.find(a=>a.id===p.authorId)
 if(!a)return ''
 const n=D.posts.filter(post=>post.authorId===a.id).length
 return '<a class="byline" href="#author/'+h(a.id)+'">'+(withPhoto?portrait(a):'')+'<div><b>'+h(a.name)+'</b><small>'+h(a.position)+'</small><small>'+t('Статей','Мақала саны','Articles')+' · '+n+'</small></div>'+arrow+'</a>'
}
function featureStory(p){
 return '<div class="feature-story">'+articleCard(p)+'<div><p>'+h(p.intro)+'</p>'+link(t('Читать статью','Мақаланы оқу','Read article'),'post/'+h(p.slug),'plain')+authorLink(p,false)+'</div></div>'
}
function article(p){
 const author=D.authors.find(a=>a.id===p.authorId)||{},file=p.document
 return `<section class="wrap inner narrow">${link(I('ChevronLeft')+nav().blog,'blog','plain')}<h1>${h(p.title)}</h1><div class="meta">${h(p.category)} · <a class="under" href="#author/${p.authorId}">${h(author.name)}</a> · ${date(p.date)} · ${Math.ceil(p.body.split(/\s+/).length/180)} ${t('мин','мин','min')}</div><p><b>${h(p.intro)}</b></p>${cover(p)}<article>${storyText(p.body,h)}</article>
 ${file?'<a class="btn soft" href="'+h(mediaURL(file))+'" download="Tele2.pdf">'+I('Download')+'PDF'+'</a>':''}
 <div class="line">${p.tags.split(',').filter(Boolean).map(v=>'<span class="tag soft">'+h(v)+'</span>').join('')}</div><div class="panel">${authorLink(p)}<p>${h(author.bio)}</p></div>${link(allJobs(),'jobs','blue')}</section>`
}
const date=n=>new Date(n).toLocaleDateString('ru-RU')
function heroHTML(p){
 const words=(lang==='RU'?p.title:t('','Өзгер, өзің болып қал','Keep growing, stay yourself')).split(' ')
 const last=words.splice(lang==='EN'?-2:-1).join(' '),first=words.shift()
 const photo=mediaURL(p.hero)
 const picture=photo
  ? `<svg class="shape" viewBox="0 0 600 540" aria-hidden="true"><path fill="#05A5FF" d="M76 461C8 312 120 209 234 140S550 9 587 140S536 558 428 598L170 618Z"/></svg><img src="${h(photo)}" alt="">`
  : `<svg class="shape" viewBox="0 0 600 540" aria-hidden="true">
   <defs>
    <clipPath id="space-hero-frame">
     <path d="M484 1365C391 1309 323 1229 279 1123L237 1137Q181 1163 132 1144L89 1128Q71 1123 82 1092L105 1023Q111 1006 139 983L218 923Q229 912 216 887C187 835 191 788 175 744L130 603C116 571 155 555 177 594L231 714L249 707L216 598C199 553 264 538 279 579L298 652C294 365 551 171 840 112C1280 22 1606 368 1530 838Q1481 1161 1180 1365Z"/>
    </clipPath>
   </defs>
   <path fill="#05A5FF" d="M168 541C42 418 49 236 248 130C409 45 551 4 582 150C615 289 525 463 458 541Z"/>
   <g transform="translate(0 28.125) scale(.375)">
    <image href="${demo?asset('portrait.webp'):'/portrait.webp?v=2'}" width="2048" height="1365" clip-path="url(#space-hero-frame)"/>
   </g>
  </svg>`
 return `<div class="visual">${picture}
  <svg viewBox="0 0 600 540" aria-hidden="true">
   <g stroke="#fff" fill="none" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
    <path d="M117 152l-30 -36M95 181l-45 -13M148 130l-9 -41"/>
    <path d="M482 55Q485 99 525 104Q483 106 478 151Q475 111 436 104Q476 98 482 55Z" fill="#0D0C0C" stroke-width="4" transform="translate(31 -25) rotate(12 480 103)"/>
    <path d="M562 20Q563 38 579 40Q563 41 561 59Q560 43 544 40Q560 37 562 20Z" fill="#12D14E" stroke-width="3"/>
   </g>
   <path d="M90 465C-45 561 234 520 399 462C561 405 655 329 539 346" fill="none" stroke="white" stroke-width="5" stroke-linecap="round"/>
  </svg>
 </div>
 <div class="intro"><h1>${first?h(first)+'<br>':''}${h(words.join(' '))} <span>${h(last)}<svg viewBox="0 0 238 27" preserveAspectRatio="none"><path d="M5 20Q100 -1 231 8Q167 6 96 20" stroke="#12D14E" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></span></h1>
 <p>${h(t(p.subtitle,'Цифрлық сервистер жаса, байланысты дамыт және Tele2 Қазақстанда өз бағытыңды тап.','Build digital products, connect people and find your path at Tele2 Kazakhstan.'))}</p>
 <div class="line">${link(h(t(p.cta,'Бос орындар','Explore jobs'))+' <small>'+openJobs().length+'</small>','jobs','dark')}${aiBtn()}</div></div>`
}
function warning(){return D.sync.last?'': '<div class="notice">'+t('Каталог временно недоступен. Обнови страницу позже.','Каталог уақытша қолжетімсіз.','Catalogue temporarily unavailable.')+'</div>'}
const formats=()=>({hybrid:t('Гибрид','Аралас','Hybrid'),remote:t('Удалённо','Қашықтан','Remote'),office:t('Офис','Кеңсе','Office')})
const employment=()=>({full:t('Полная','Толық','Full-time'),part:t('Частичная','Ішінара','Part-time'),project:t('Проектная','Жобалық','Project'),probation:t('Стажировка','Тағылымдама','Internship')})
const jobMeta=j=>[j.salary,j.exp,employment()[j.type],formats()[j.format],j.date&&date(j.date)].filter(Boolean).map(v=>'<span>· '+h(v)+'</span>').join('')

const cover=p=>p.cover?'<img class="storyPhoto'+(p.cover.endsWith('/story-data-office.webp')||p.cover===demo?.assets['/story-data-office.webp']?' storyPoster':'')+'" src="'+h(mediaURL(p.cover))+'" alt="'+h(p.author)+'">':'<div class="cover"><b>'+h(p.category)+'</b><img alt="" src="'+asset('0.webp')+'"></div>'
function authorPage(){
 const a=D.authors.find(a=>a.id===id)
 if(!a)return section('404',link(nav().blog,'blog'))
 document.title=a.name+' | Tele2 Space'
 return section(h(a.name),'<div class="author-intro">'+portrait(a)+'<div><b>'+h(a.position)+'</b><p class="summary">'+h(a.bio)+'</p></div></div><h2>'+t('Статьи автора','Автор мақалалары','Articles by this author')+'</h2>'+ '<div class="records">'+D.posts.filter(p=>p.authorId===id).map(articleCard).join('')+'</div>')
}
const bell='<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10a7 7 0 0 1 14 0c0 4 1 5 2 7H3c1-2 2-3 2-7ZM10 20q2 3 4 0"/></svg>'
const notifyLabel=()=>t('Подписаться','Жазылу','Subscribe')
const sampleOnly=()=>t('Для демо используй вымышленный адрес.','Демо үшін ойдан шығарылған мекенжайды пайдалан.','Use a fictional email for this demo.')
const skills=['SQL','Python','A/B-тесты','CRM','Мониторинг','5G','Продажи','Excel','Jira','Figma','Power BI','LTE','CVM','Управление проектами','Клиентский сервис','Go','Docker','Linux','Kafka','BPMN','UX','Маркетинг']
async function request(route:string,body:any){
 const r=await fetch('/open/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal})
 const response=await r.json();if(!r.ok)throw Error(response.error)
 return response
}
function track(event:string){
 if(demo)return
 void request('event',{event}).catch(()=>{})
 const w=window as any
 w.dataLayer?.push({event})
 w.amplitude?.track?.(event)
}
function describe(f:Record<string,string>){
 const view:Record<string,string>={...f,dir:dirs()[Number(f.dir)]||'',cat:types[Number(f.cat)]||'',type:employment()[f.type],format:formats()[f.format]}
 return Object.keys(f).filter(k=>f[k]).map(k=>view[k]||f[k]).join(' · ')
}
let snapshot:Record<string,string>={}
const paired=!!demo&&location.origin==='http://127.0.0.1:4177'&&typeof fetch==='function'
const submissions:any[]=[]
const resumeError=()=>t('Выбери файл PDF или DOCX размером до 5 МБ.','5 МБ-қа дейінгі PDF немесе DOCX файлын таңда.','Choose a PDF or DOCX file up to 5 MB.')
function validResume(file:File){
 return !!file?.size&&file.size<=5*1024*1024&&/\.(pdf|docx)$/i.test(file.name)
}
function applyForm(job:Job){
 const title=t('Отклик на вакансию','Бос орынға өтінім','Apply for a job')
 pop(`<h2>${title}</h2><form class="cv-form" data-form="apply" data-id="${h(job.id)}" autocomplete="off">
 ${demo?'':'<small>'+t('Отклик останется на тестовом стенде. В Sobes он не отправляется.','Өтінім сынақ жүйесінде қалады.','This test application stays here and is not sent to Sobes.')+'</small>'}
 <div class="cv-role"><b>${h(job.title)}</b><span>${I('MapPin',15)} ${h(job.city)}</span></div>
 <label>${t('Имя и фамилия','Аты-жөнің','Full name')}<input name="fullName" maxlength="120" required placeholder="${t('Например, Алия Садыкова','Мысалы, Әлия Садықова','Your name')}"></label>
 <div class="cv-contacts"><label>Email<input name="email" type="email" maxlength="180" required placeholder="name@example.org"></label>
 <label>${t('Телефон','Телефон','Phone')}<input type="tel" name="phone" maxlength="24" required placeholder="+7 700 123 45 67"></label></div>
 <div><b>${t('Резюме','Түйіндеме','Résumé')}</b>
 <div class="cv-area"><label class="cv-file">${I('CloudUpload',25)}<span><b data-filename>${t('Выберите или перетащите файл','Файлды таңдаңыз немесе сүйреп әкеліңіз','Choose or drag a file')}</b><small data-filesize>${t('PDF или DOCX, до 5 МБ','PDF немесе DOCX, 5 МБ дейін','PDF or DOCX, up to 5 MB')}</small></span>
 <input name="resume" type="file" accept=".pdf,.docx" required></label>
 <button type="button" data-do="removeCV" aria-label="${t('Убрать файл','Файлды жою','Remove file')}" hidden>${I('X',18)}</button></div></div>
 <label class="cv-letter"><span>${t('Мотивационное письмо','Мотивациялық хат','Cover letter')} <small>${t('Необязательно','Міндетті емес','Optional')}</small></span>
 <textarea maxlength="2000" name="motivation" rows="3" placeholder="${t('Почему тебе интересна эта вакансия?','Бұл жұмыс саған неге қызықты?','Why are you interested in this role?')}"></textarea></label>
 <label class="check"><input type="checkbox" name="consent" required>${t('Даю согласие на обработку персональных данных для рассмотрения отклика.','Өтінімді қарау үшін жеке деректерімді өңдеуге келісемін.','I consent to the processing of my personal data for this application.')}</label>
 <button type="submit" disabled class="btn dark">${t('Отправить отклик','Өтінімді жіберу','Submit application')}</button>
 </form>`)
}
function showFile(input:HTMLInputElement){
 const file=input.files?.[0]
 const invalid=!!file&&!validResume(file)
 if(invalid)input.value=''
 const attached=!!file&&!invalid
 const area=modal.querySelector('.cv-area')!
 area.classList.toggle('has-cv',attached)
 area.querySelector('[data-filename]')!.textContent=attached?file!.name:t('Выберите или перетащите файл','Файлды таңдаңыз немесе сүйреп әкеліңіз','Choose or drag a file')
 area.querySelector('[data-filesize]')!.textContent=attached?t('Файл прикреплён','Файл тіркелді','File attached')+' · '+Math.ceil(file!.size/1024)+' '+t('КБ · Заменить','КБ · Ауыстыру','KB · Replace'):t('PDF или DOCX, до 5 МБ','PDF немесе DOCX, 5 МБ дейін','PDF or DOCX, up to 5 MB')
 area.querySelector('button')!.hidden=!attached
 $('.err').textContent=invalid?resumeError():''
 if(input.form)updateSubmit(input.form)
}
let outsideStart=false
function outside(e:MouseEvent){
 const r=modal.getBoundingClientRect()
 return e.target===modal&&(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)
}
modal.addEventListener('pointerdown',e=>{outsideStart=outside(e)},{signal})
// Vertical covers uploaded in the CMS are posters: show them whole instead of cropping to a wide frame
const markPoster=(img:EventTarget|null)=>{
 if(img instanceof HTMLImageElement&&img.classList.contains('storyPhoto')&&!img.closest('.byline')&&img.naturalHeight>img.naturalWidth)img.classList.add('storyPoster')
}
document.addEventListener('load',e=>markPoster(e.target),{capture:true,signal})
modal.addEventListener('click',e=>{
 if(outsideStart&&outside(e)&&(modal.querySelector('.cv-form')||modal.querySelector('form[data-form="subscribe"]')))modal.close()
 outsideStart=false
},{signal})
function validPhone(value:string){
 return value.length<=24&&/^\+?[0-9() .-]+$/.test(value)&&/^\d{7,15}$/.test(value.replace(/\D/g,''))
}
const validEmail=(value:string)=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)
function updateSubmit(form:HTMLFormElement){
 const field=(key:string)=>form.querySelector<HTMLInputElement>('input[name='+key+']')!
 const email=field('email')
 const ready=email.validity.valid&&validEmail(email.value.trim())&&field('consent').checked
  &&(form.dataset.form==='subscribe'||(field('fullName').value.trim()&&validPhone(field('phone').value.trim())&&validResume(field('resume').files?.[0]!)))
 form.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled=!ready||form.dataset.sending==='yes'
}
for(const event of ['input','change'])modal.addEventListener(event,e=>{
 const input=e.target as HTMLInputElement
 if(!input.form?.dataset.form)return
 if(input.name==='resume'&&event==='change')showFile(input)
 else updateSubmit(input.form)
},{signal})
async function sendCV(params:FormData,job:string,email:string){
 const fullName=String(params.get('fullName')||'').trim()
 const phone=String(params.get('phone')||'').trim()
 const resume=params.get('resume') as File
 const motivation=String(params.get('motivation')||'').trim()
 if([...motivation].length>2000)throw Error('motivation')
 if(!fullName||fullName.length>120)throw Error('name')
 if(!validPhone(phone))throw Error('phone')
 if(!validResume(resume))throw Error('resume')
 const bytes=new Uint8Array(await resume.slice(0,5).arrayBuffer())
 const signature=String.fromCharCode(...bytes)
 if(/\.pdf$/i.test(resume.name)?signature!=='%PDF-':!signature.startsWith('PK\x03\x04'))throw Error('resume')
 if(demo&&email==='error@example.org')throw Error('unavailable')
 if(demo&&!paired){
  if(submissions.some(r=>r.email===email&&r.job===job))throw Error('duplicate')
  submissions.push({job,email,fullName,phone,resume,motivation})
  return
 }
 params.set('motivation',motivation);params.set('job',job);params.set('email',email);params.set('fullName',fullName);params.set('phone',phone)
 const r=await fetch('/open/apply',{method:'POST',body:params,signal})
 if(!r.ok)throw Error(r.status===413?'resume':(await r.json()).error)
}
function emailForm(){
 snapshot=Object.fromEntries(Object.entries(filter).map(([k,v])=>[k,v.trim()]).filter(([,v])=>v))
 const summary=describe(snapshot)
 const title=t('Вакансии на почту','Поштаға бос орындар','Email alerts')
 const radio=(val,label,desc,checked)=>'<label class="option"><input type="radio" name="scope" value="'+val+'" '+(checked?'checked':'')+'><span>'+h(label)+'<small>'+h(desc)+'</small></span></label>'
 const choice=  (summary?radio('search',t('По моему поиску','Менің іздеуім бойынша','Current search'),summary,true):'')+radio('all',t('Все новые вакансии','Барлық жаңа бос орындар','All new jobs'),t('Все города и направления','Барлық қалалар мен бағыттар','All cities and teams'),!summary)+(!summary?'<a href="#jobs" class="under">'+t('Выбрать фильтры в каталоге','Сүзгілерді таңдау','Choose filters')+'</a>':'')
 pop('<h2>'+title+'</h2><form data-form="subscribe">'+choice+'<label>Email<input name="email" type="email" pattern=".+@.+[.].+" maxlength="180" placeholder="demo@example.org" required autocomplete="off"></label><small>'+sampleOnly()+'</small><label class="check"><input type="checkbox" required name="consent">'+t('Согласен на обработку email и рассылку вакансий. Отписаться можно в любом письме.','Email өңдеуге және хабарламалар алуға келісемін. Әр хатта жазылымнан бас тартуға болады.','I consent to email processing and job alerts. Unsubscribe in any message.')+'</label><button class="btn dark" type="submit" disabled>'+notifyLabel()+'</button></form>')
}
function success(title:string,body:string){
 pop('<div class="success">'+I('CircleCheck',42)+'</div><h2>'+h(title)+'</h2><p>'+h(body)+'</p>'+link(allJobs(),'jobs','dark'))
}
function match(){
 pop('<h2>Space Match</h2><p>'+t('Выбери знакомые навыки. Покажем вакансии, где они пригодятся.','Дағдыларыңды таңда. Сәйкес бос орындарды көрсетеміз.','Select skills to find roles that use them.')+'</p><div class="line skills">'+skills.map((s,i)=>btn(h(s),'pick:'+i,picked.includes(s)?'dark':'soft')).join('')+'</div>'+btn(t('Подобрать вакансии','Бос орындарды табу','Find jobs'),'find','dark'))
}
function render(){
 document.documentElement.lang=lang.toLowerCase()
 const meta=page==='jobs'?['jobsTitle','jobsSeo']:page==='blog'?['blogTitle','blogSeo']:['seoTitle','seo']
 const j=page==='job'&&jobBy(id),p=page==='post'&&postBy(id)
 const info=page==='about'?{title:nav().about+' | Tele2 Space',description:copy.about.split('. ')[0]+'.'}:j?searchMeta('job',j,j.meta||D.jobSEO?.[id],lang):p?searchMeta('post',p,p,lang):null
 document.title=info?.title||D.home[meta[0]]||(page==='jobs'?'Вакансии | Tele2 Space':page==='blog'?'Блог | Tele2 Space':D.home.seoTitle)
 const description=$('meta[name=description]')
 if(description)description.content=info?.description||D.home[meta[1]]||D.home.seo
 let body=page==='job'&&!j&&!D.sync.last?section(nav().jobs,warning()):page==='home'?home():page==='jobs'?jobs():page==='job'&&jobBy(id)?detail(jobBy(id)):page==='about'?about():page==='blog'?section(nav().blog+' Tele2 Space',D.posts.length?'<div class="records">'+D.posts.map(articleCard).join('')+'</div>':empty(t('Пока нет статей','Мақала жоқ','No articles'))):page==='post'&&postBy(id)?article(postBy(id)):page==='author'?authorPage():['unsubscribe','confirm'].includes(page)?section(page==='confirm'?t('Подтверди подписку','Жазылымды раста','Confirm subscription'):t('Отписаться от вакансий','Жазылымнан бас тарту','Unsubscribe'),btn(page==='confirm'?t('Подтвердить','Растау','Confirm'):t('Отписаться','Бас тарту','Unsubscribe'),'token','dark')):section('404',link(nav().home,'home'))
 app.innerHTML=siteLinks(header()+'<main>'+body+'</main>'+footer())
 if(page==='jobs')results()
}
function route(){
 modal.close()
 const prev=page
 const path=(location.pathname||'/').split('/')
 const target=path[1]==='about'?'about':path[1]==='vacancies'?(path[2]?'job/'+path[2]:'jobs'):path[1]==='blog'?(path[2]?'post/'+path[2]:'blog'):'home'
 ;[page,id='']=(location.hash.slice(1)||target).split('/')
 if(page==='jobs'&&(id||prev!=='job')){filter=fresh();if(/^[0-3]$/.test(id))filter.dir=id;pageNo=1}
 if(page!=='jobs'&&page!=='job')filter=fresh()
 render();scrollTo(0,0)
 if(page==='job'&&jobBy(id))track('job_view')
 if(page==='post')track('article_view')
}
document.addEventListener('click',async ev=>{
 const node=ev.target as Element
 const a=node.closest('a')
 if(a){
  if(a.hasAttribute('data-sobes'))track('apply_click')
  if(a.hash==='#subscribe'){ev.preventDefault();emailForm();return}
  modal.close()
  if(cleanPaths&&demo&&a.origin===location.origin&&!a.hasAttribute('download')&&!ev.metaKey&&!ev.ctrlKey&&!ev.shiftKey&&!ev.altKey){
   ev.preventDefault()
   history.pushState(null,'',a.href);route();return
  }
  if(a.hash&&a.hash===location.hash)route()
  return
 }
 const b=node.closest<HTMLElement>('[data-do]');if(!b)return
 const [act,k]=b.dataset.do!.split(':')
 try{
  switch(act){
   case 'theme': theme.toggle();break
   case 'subscribe': emailForm();break
   case 'apply':track('apply_click');applyForm(jobBy(k));break
   case 'removeCV':{
    const input=modal.querySelector<HTMLInputElement>('input[name=resume]')!
    input.value='';showFile(input);input.focus();break
   }
   case 'close':modal.close();break
   case 'token':
    if(demo)throw Error('demo')
    await request(page,{token:id})
    success(page==='confirm'?t('Подписка активна','Жазылым белсенді','Subscribed'):t('Подписка отменена','Жазылым тоқтатылды','Unsubscribed'),'Tele2 Space')
    history.replaceState(null,'',location.pathname);page='home';render();break
   case 'menu':pop('<div class="stack">'+Object.entries(nav()).map(([k,v])=>link(v,k,'soft')).join('')+'</div>');break
   case 'lang':pop('<h3>Тіл · Язык · Language</h3><div class="line">'+['KK','RU','EN'].map((l,i)=>btn(['Қазақша','Русский','English'][i],'set:'+l,l===lang?'blue':'soft')).join('')+'</div>');break
   case 'set':lang=k;store('lang',lang);modal.close();render();track('lang_change');break
   case 'num':pageNo=+k;results();$('#filters').scrollIntoView();break
   case 'reset':filter=fresh();sortBy='date';pageNo=1;render();break
   case 'match':match();track('match');break
   case 'pick':picked=picked.includes(skills[+k])?picked.filter(s=>s!==skills[+k]):[...picked,skills[+k]];b.className='btn '+(picked.includes(skills[+k])?'dark':'soft');break
   case 'find':{
    const ids:string[]=demo?Array.from(new Set(picked.flatMap(s=>demo.match[s]||[]))):await request('match',{skills:picked})
    const items=ids.map(jobBy).filter(Boolean).slice(0,5)
    pop('<h2>Space Match</h2>'+(items.map(j=>'<a class="match" href="#job/'+j.id+'"><strong>'+h(j.title)+'</strong><b>'+h(j.city)+'</b><p>'+h(j.skills)+'</p></a>').join('')||empty(t('Выбери другие навыки','Басқа дағдыларды таңда','Try other skills')))+btn(t('Изменить','Өзгерту','Edit'),'match','soft')+(items.length?btn(t('Поделиться','Бөлісу','Share'),'share:'+items.map(j=>j.id).join(','),'dark'):''))
    break
   }
   case 'share':{
    const text=k.split(',').map(jobBy).map(j=>j.title+' '+(j.url||'')).join('\n');track('share')
    try{await navigator.clipboard.writeText(text);b.textContent=t('Скопировано','Көшірілді','Copied')}catch{pop('<textarea readonly>'+h(text)+'</textarea>')}
    break
   }
  }
 }catch{error(Error(t('Не удалось выполнить действие. Проверь ссылку или повтори позже.','Сілтемені тексеріп, қайталап көр.','Check the link or try again later.')))}
},{signal})
app.addEventListener('input',(e:any)=>{
 const el=e.target
 if(el.name==='sort')sortBy=el.value
 else if(el.closest('#filters'))filter[el.name]=el.value
 else return
 pageNo=1;results()
},{signal})
modal.addEventListener('submit',async ev=>{
 ev.preventDefault()
 const f=ev.target as HTMLFormElement,params=new FormData(f)
 const email=String(params.get('email')||'').trim().toLowerCase()
 const op=f.dataset.form!,job=f.dataset.id,consent=params.has('consent')
 const filters=params.get('scope')==='search'?snapshot:{}
 const submit=f.querySelector('button[type=submit]') as HTMLButtonElement
 if(f.dataset.sending==='yes')return
 f.dataset.sending='yes'
 submit.disabled=true
 try{
  if(!validEmail(email)||!consent)throw Error('invalid')
  if(op==='apply')await sendCV(params,job!,email)
  else if(demo){
   if(email==='error@example.org')throw Error('unavailable')
   const data=load('demo',[])
   data.push({op,email,filters});localStorage.setItem('space7-demo',JSON.stringify(data))
  }else await request(op,{email,filters,consent})
  if(!f.isConnected)return
  track(op==='apply'?'apply_success':'subscribe')
  if(op==='apply')success(t('Тестовый отклик принят','Сынақ өтінімі қабылданды','Test application received'),(jobBy(job)?.title||'')+' · '+(demo&&!paired?t('Резюме прикреплено только в этой вкладке. Данные не отправлены работодателю.','Түйіндеме тек осы бетте тіркелді. Деректер жұмыс берушіге жіберілген жоқ.','Résumé attached in this tab only. Nothing was sent to the employer.'):t('Отклик с резюме сохранён на тестовом стенде.','Өтінім мен түйіндеме сынақ серверінде сақталды.','Application and résumé saved on the test server.')))
  else success(demo?t('Подписка сохранена в демо','Демо жазылым сақталды','Saved in demo'):t('Проверь почту','Поштаңды тексер','Check your email'),(describe(filters)||t('Все новые вакансии','Барлық жаңа бос орындар','All new jobs'))+' · '+(demo?t('В автономной версии письма не отправляются.','Демо хат жібермейді.','Offline preview sends no email.'):t('Для новой подписки открой письмо в Mailpit и подтверди адрес в течение суток.','Mailpit арқылы бір тәулік ішінде раста.','For a new alert, confirm via Mailpit within 24 hours.')))
 }catch(e:any){
  if(!f.isConnected)return
  const messages={motivation:t('Сократи письмо до 2 000 символов.','Хатты 2 000 таңбаға дейін қысқарт.','Use up to 2,000 characters.'),name:t('Введи имя и фамилию.','Аты-жөніңді жаз.','Enter your name.'),phone:t('Проверь номер телефона.','Телефон нөмірін тексер.','Check your phone number.'),resume:resumeError(),duplicate:t('Ты уже откликался на эту вакансию с этого адреса.','Бұл поштадан өтінім жіберілген.','You already applied with this email.'),closed:t('Приём откликов завершён.','Өтінім қабылдау тоқтатылды.','This job has closed.'),invalid:t('Проверь email и согласие.','Пошта мен келісімді тексер.','Check your email and consent.')}
  error(Error(messages[e.message]||t('Не удалось подтвердить отправку. Проверь соединение и повтори попытку.','Жіберу расталмады. Қайталап көр.','Could not confirm submission. Try again.')))
 }finally{
  delete f.dataset.sending
  updateSubmit(f)
 }
},{signal})
if(cleanPaths&&demo)window.addEventListener('popstate',route,{signal})
else window.addEventListener('hashchange',route,{signal})
async function updateCatalog(){
 const res=await fetch('/open/catalog',{cache:'no-store',signal})
 if(!res.ok)throw Error()
 const data=parseCatalog(await res.json())
 D.jobs=data.jobs;D.sync=data;store('catalog',data)
 if(demo){
  demo.match=Object.create(null)
  for(const j of D.jobs)for(const skill of j.skills.split(/,\s*/))if(skill)(demo.match[skill]??=[]).push(j.id)
 }
}
if(!demo||paired){
 const refresh=async()=>{
  if(document.hidden||signal.aborted||(!demo&&(page!=='job'&&page!=='jobs'&&page!=='home'||page==='jobs'&&document.activeElement?.matches('input,select'))))return
  const old=JSON.stringify([D.jobs,!!D.sync.last])
  try{await updateCatalog();if(!signal.aborted&&old!==JSON.stringify([D.jobs,!!D.sync.last])){
   if(modal.open)modal.addEventListener('close',render,{signal,once:true})
   else render()
  }}catch{}
 }
 window.addEventListener('focus',refresh,{signal})
 document.addEventListener('visibilitychange',refresh,{signal})
 window.addEventListener('storage',e=>{if(e.key==='space7-reload-catalog')void refresh()},{signal})
}
async function start(){
 if(!demo&&initial.catalog){
  store('catalog',initial.catalog)
 }else if(!demo||paired){
  try{
   await updateCatalog()
  }catch{
   let cache:Catalog|null=null
   try{cache=parseCatalog(load('catalog',null))}catch{}
   D.jobs=cache?.jobs||demo?.jobs||[];D.sync={last:cache?.last,error:'offline'}
  }
 }
 if(!signal.aborted){route();track('visit')}
}
void start()
return ()=>{abort.abort();clearTimeout(timer)}
}
