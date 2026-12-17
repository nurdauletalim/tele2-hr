// Run from inside the web container. Uses the public and private gateway host names.
import {request} from 'node:http'
import assert from 'node:assert/strict'
import {parseCatalog} from './src/content/catalog.ts'
function read(path,staff=false){
 const port=staff?8081:8080
 return new Promise((resolve,reject)=>{
  const req=request({host:'gateway',port,path,headers:{Host:(staff?'127.0.0.1':'localhost')+':'+port}},res=>{
   const parts=[]
   res.on('data',part=>parts.push(part))
   res.on('end',()=>resolve({status:res.statusCode,body:Buffer.concat(parts).toString()}))
   res.on('error',reject)
  })
  req.setTimeout(18000,()=>req.destroy(Error('Timeout '+path)))
  req.on('error',reject)
  req.end()
 })
}
const result=await read('/open/catalog')
assert.equal(result.status,200,'Java catalog')
const {jobs,last,error}=parseCatalog(JSON.parse(result.body))
assert.ok(last,'No successful Sobes import')
if(error)console.warn('Используется сохранённая выгрузка.')
const home=await read('/')
assert.equal(home.status,200,'Next home')
assert.equal((await read('/login',true)).status,200,'Team login')
assert.equal((await read('/private/applications',true)).status,401,'Anonymous staff access')
for(const route of ['/private/applications','/api/users','/desk','/admin']){
 assert.equal((await read(route)).status,404,route)
}
if(jobs.length){
 const page=await read('/vacancies/'+jobs[0].id)
 assert.equal(page.status,200)
 assert.match(page.body,/<script[^>]+application\/ld\+json[^>]*>[^<]*JobPosting/)
 assert.ok(page.body.includes('http://localhost:8080/vacancies/'+jobs[0].id))
}
console.log('OK · Next.js · Java · кабинет · публичный доступ · вакансий в каталоге '+jobs.length)
