// The header is re-created on navigation. Only update the switch on theme changes
// so filters, keyboard focus, scroll position and drafts remain intact.
export function mountTheme(signal:AbortSignal){
 const key='tele2-v7-theme'
 const root=document.documentElement
 let dark=false
 try{dark=localStorage.getItem(key)==='dark'}catch{}
 function apply(){
  if(root.dataset)root.dataset.theme=dark?'dark':'light'
  const control=document.querySelector('.theme-toggle')
  control?.setAttribute?.('aria-checked',String(dark))
 }
 apply()
 window.addEventListener('storage',e=>{
  if(e.key===key||e.key===null){dark=e.newValue==='dark';apply()}
 },{signal})
 function toggle(){
  dark=!dark
  apply()
  try{localStorage.setItem(key,dark?'dark':'light')}catch{}
 }
 function button(lang='RU'){
  const label=lang==='KK'?'Қараңғы тақырып':lang==='EN'?'Dark mode':'Тёмная тема'
  const title=lang==='KK'?'Тақырыпты ауыстыру':lang==='EN'?'Switch theme':'Переключить тему'
  return '<button type="button" class="theme-toggle" data-action="theme" data-do="theme" role="switch" aria-checked="'+dark+'" aria-label="'+label+'" title="'+title+'">'+
   '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 1.5v2.2M12 20.3v2.2M1.5 12h2.2M20.3 12h2.2M4.6 4.6l1.55 1.55M17.85 17.85l1.55 1.55M4.6 19.4l1.55-1.55M17.85 6.15l1.55-1.55"/></svg>'+
   '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 14A9.25 9.25 0 0 1 10 3a9.25 9.25 0 1 0 11 11Z"/></svg></button>'
 }
 return {button,toggle}
}
