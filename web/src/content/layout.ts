export function storyText(body:string,escape:(text:string)=>string){
 return body.split(/\n+/).map(s=>s.startsWith('## ')?'<h3>'+escape(s.slice(3))+'</h3>':'<p>'+escape(s)+'</p>').join('')
}

// Only fixed artwork and escaped text are inserted into this markup, shared by Next and the preview.
function plain(s:string){
 return String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
}
type Translate=(ru:string,kk:string,en:string)=>string
const russian:Translate=ru=>ru
function benefitIcon(index:number){
 const lines=[
  'M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7',
  'M3 18h5V13h5V8h7M14 3h7v7',
  'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M8.5 3a4 4 0 1 0 .01 0M16 3a4 4 0 0 1 0 8m1 3q5 1 5 7',
  'M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13ZM5 11h4l2-4 2 8 2-4h4',
  'M2 8q10-9 20 0M5 12q7-7 14 0M8 16q4-4 8 0M12 20h.01',
  'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',
  'M3 8h18v5H3zM5 13v8h14v-8M12 8v13M12 8C1 8 6-3 12 8c6-11 11 0 0 0'
 ]
 return '<svg aria-hidden="true" width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+lines[index%7]+'"/></svg>'
}
export function benefitsHTML(raw:string,t:Translate=russian){
 const cards=raw.split('\n').filter(v=>v.trim()).map((line,i)=>{
  const [heading,...rest]=line.split('|')
  const [lead,...more]=rest.join('|').trim().split(/(?<=[.!?])\s+/)
  return '<article class="benefit"><span class="benefit-icon">'+benefitIcon(i)+'</span><h3>'+plain(heading.trim())+'</h3><p>'+plain(lead)+'</p>'+
   (more.length?'<details><summary><span>'+t('Подробнее','Толығырақ','Read more')+'</span><span>'+t('Свернуть','Жинау','Show less')+'</span></summary><p>'+plain(more.join(' '))+'</p></details>':'')+'</article>'
 }).join('')
 return '<div class="benefit-grid">'+cards+'</div>'
}
export function companyHTML(home:any,copy:any,asset=(p:string)=>'/'+p,t:Translate=russian){
 const jobs=t('Все вакансии','Барлық бос орындар','All vacancies')
 const [first,...body]=String(copy.about).split(/(?<=[.!?])\s+/)
 const cards=copy.culture.map(([name,info]:string[],i:number)=>'<article><span aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span><h3>'+plain(name)+'</h3><p>'+plain(info)+'</p></article>').join('')
 return '<div class="wrap company">'+
  '<section class="company-hero"><div><h1>'+t('О компании','Компания туралы','About us')+'</h1><p class="company-lead">'+plain(first)+'</p><p>'+plain(body.join(' '))+'</p><a class="btn dark" href="#jobs">'+jobs+' <span aria-hidden="true">↗</span></a></div>'+
  '<div class="company-orbit" aria-hidden="true"><img src="'+plain(asset('1.webp'))+'" alt=""></div></section>'+
  '<section class="company-evp"><h2>'+t('Территория возможностей','Мүмкіндіктер кеңістігі','Space to grow')+'</h2><p>'+plain(home.evp)+'</p></section>'+
  '<section><h2>'+t('Культура и развитие','Мәдениет және даму','Culture and growth')+'</h2><div class="value-grid">'+cards+'</div></section>'+
  '<section><h2>'+t('Условия и бенефиты','Жеңілдіктер','Benefits')+'</h2><p class="benefit-note">Набор программ и льгот зависит от позиции и формата работы. Подробности уточни у рекрутера.</p>'+benefitsHTML(home.benefits,t)+'</section>'+
  '<section class="company-office"><div><h2>'+t('Выбирай пространство под задачу','Жұмыс кеңістігі','Workspace')+'</h2><p>'+plain(copy.office)+'</p><a class="btn blue" href="#jobs">'+jobs+' <span aria-hidden="true">↗</span></a></div><img loading="lazy" src="'+plain(asset('hero.webp'))+'" alt=""></section></div>'
}
