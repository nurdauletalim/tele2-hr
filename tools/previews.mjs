import fs from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const read=p=>fs.readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),icons=json('web/src/content/icons.json')
// The standalone HTML preview has no Next.js asset server.
const siteCSS=read('web/src/ui/site.css').replace(/url\("\.\/fonts\/(Tele2Slab-[A-Za-z]+\.otf)"\)/g,(_,file)=>
 'url("data:font/otf;base64,'+fs.readFileSync('web/src/ui/fonts/'+file).toString('base64')+'")')
const {jobs,...content}=json('tests/public.json')
const script=name=>stripTypeScriptTypes(read('web/src/'+name+'.ts')).replace(/^import .*$/gm,'').replaceAll('export function','function')
const assets=Object.fromEntries(fs.readdirSync('web/public').filter(k=>k.endsWith('.webp')).map(k=>['/'+k,'data:image/webp;base64,'+fs.readFileSync('web/public/'+k).toString('base64')]))
let match={}
for(const j of jobs){
 j.id=String(j.source)
 for(const skill of j.skills.split(', '))(match[skill]??=[]).push(j.id)
}
content.authors.unshift({id:'editorial',name:'Редакция Tele2 Space',position:'Команда Tele2',bio:'Рассказываем о профессиях и людях Tele2.'})
content.authors.find(a=>a.id==='a1').photo=assets['/story.webp']
const samples={...json('tests/team.json'),jobs,authors:content.authors,posts:content.posts.map(p=>({...p,cover:assets[p.cover]||'',_status:'published'}))}
fs.mkdirSync('dist',{recursive:true})
function build(filename,name,fn,args){
 const run=script('content/layout')+'\n'+script('ui/theme')+'\n'+script('content/seo')+'\n'+script('content/catalog')+'\n'+script('ui/'+name)+'\n'+fn+'(...'+JSON.stringify(args).replaceAll('<','\\u003c')+')'
 fs.writeFileSync('dist/Tele2-'+filename+'-v7.html','<!doctype html><html lang="ru"><head><meta charset="UTF-8"><script data-init="theme">try{if(localStorage.getItem("tele2-v7-theme")==="dark")document.documentElement.dataset.theme="dark"}catch{}</script><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="description" content="Tele2 Space"><title>Tele2 Space · '+filename+'</title><style>'+siteCSS+(name==='team'?read('web/src/ui/team.css'):'')+'</style></head><body><div id="app"></div><dialog id="modal"></dialog><div id="toast" role="status"></div><script>'+run+'</script></body></html>')
}
build('Space','portal','mountPortal',[content,json('web/src/content/copy.json'),icons,{assets,jobs,match}])
build('Team','team','mountTeam',[['super-admin'],icons,samples])
