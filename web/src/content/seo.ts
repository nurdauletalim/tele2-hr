// Shared by Next, browser navigation and the editorial preview.
export function seoFields(values:any={}){
 const result:Record<string,string>={}
 for(const suffix of ['','Kk','En']){
  for(const name of ['seoTitle','seo']){
   const key=name+suffix
   result[key]=typeof values[key]==='string'?values[key].trim().replace(/\s+/g,' '):''
  }
 }
 return result
}
export function searchMeta(kind:string,entry:any,custom:any={},language='RU'){
 const lang=language==='KK'?'Kk':language==='EN'?'En':''
 const fields=seoFields(custom)
 const title=String(entry.title||'').trim()
 const job=kind==='job'
 const head=job?[title,entry.city].filter(Boolean).join(' · '):title
 const summary=String(job?(entry.body||entry.conditions||entry.skills||head):(entry.intro||entry.body||title)).replace(/^##\s*/gm,'').replace(/\s+/g,' ').trim()
 const short=summary.length<=160?summary:summary.slice(0,159).replace(/\s+\S*$/,'').trimEnd()+'…'
 return {
  title:fields['seoTitle'+lang]||fields.seoTitle||(head?head+' | Tele2 Space':'Tele2 Space'),
  description:fields['seo'+lang]||fields.seo||short
 }
}
