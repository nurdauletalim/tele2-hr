import {getPayload} from 'payload'
import config from './payload.config'
import fs from 'node:fs'
import path from 'node:path'
async function main(){
 const home=JSON.parse(fs.readFileSync('src/content/home.json','utf8'))
 const article=JSON.parse(fs.readFileSync('src/content/story.json','utf8'))
 const p=await getPayload({config})
 if(process.env.LOCAL_BOOTSTRAP!=='yes')throw Error('Local Compose only')
 if(!(await p.count({collection:'users'})).totalDocs){
  await p.create({collection:'users',data:{email:'admin@space.test',password:process.env.FIRST_PASSWORD!,roles:['super-admin']}})
 }
 const folder=process.env.BOOTSTRAP_DIR||'.local-bootstrap'
 fs.mkdirSync(folder,{recursive:true})
 const teamMarker=path.join(folder,'demo-team-v1')
 const staffPassword=process.env.DEMO_STAFF_PASSWORD
 if(staffPassword&&!fs.existsSync(teamMarker)){
  const team=[
   {email:'dana@space.test',roles:['recruiter','editor']},
   {email:'art@space.test',roles:['editor']},
   {email:'hr@space.test',roles:['recruiter']}
  ] as const
  for(const {email,roles} of team){
   const existing=await p.count({collection:'users',where:{email:{equals:email}}})
   if(!existing.totalDocs)await p.create({collection:'users',data:{email,roles:[...roles],password:staffPassword}})
  }
  fs.writeFileSync(teamMarker,'ok')
 }
 const seeded=path.join(folder,'seeded')
 const editorial=await p.count({collection:'authors',where:{name:{equals:'Редакция Tele2 Space'}}})
 if(!editorial.totalDocs)await p.create({collection:'authors',data:{name:'Редакция Tele2 Space',position:'Команда Tele2',bio:'Рассказываем о профессиях и людях Tele2.'}})
 if(!fs.existsSync(seeded)){
  const h=await p.findGlobal({slug:'home'})
  if(!h?.title)await p.updateGlobal({slug:'home',data:{...home,_status:'published'}})
  if(!(await p.count({collection:'posts'})).totalDocs){
   const {id,author,position,bio,status,...rest}=article
   const image=await p.create({collection:'media',data:{alt:'Карьерные истории'},filePath:path.resolve('public/story.webp')})
   const a=await p.create({collection:'authors',data:{name:author,position,bio,photo:image.id}})
   await p.create({collection:'posts',data:{...rest,author:a.id,date:'2026-12-14T06:00:00.000Z',cover:image.id,_status:'published'}})
  }
  fs.writeFileSync(seeded,'ok')
 }
 await p.destroy()
}
await main().catch(e=>{console.error(e);process.exit(1)})
