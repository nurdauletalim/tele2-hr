import assert from 'node:assert/strict'
import fs from 'node:fs'
import {parseCatalog} from '../web/src/content/catalog.ts'
const spec=JSON.parse(fs.readFileSync(new URL('../integration/Tele2-v8-openapi.json',import.meta.url)))
const schemas=spec.components.schemas
const refs=JSON.stringify(spec).matchAll(/#\/components\/schemas\/(\w+)/g)
for(const [,name] of refs)assert.ok(schemas[name],name)
const {example}=schemas.Job
const sample={jobs:[example],last:null,error:''}
parseCatalog(sample)
assert.throws(()=>parseCatalog({...sample,jobs:[{...example,id:Number(example.id)}]}))
assert.throws(()=>parseCatalog({...sample,jobs:[example,example]}))
assert.throws(()=>parseCatalog({...sample,jobs:[{...example,skills:[]}]}))
const source=['Api'].map(n=>fs.readFileSync(new URL('../service/src/main/java/kz/space/'+n+'.java',import.meta.url),'utf8')).join('\n')
for(const route of Object.keys(spec.paths))assert.ok(source.includes(route),route)
console.log('OK: Java route names, OpenAPI references, sample and invalid catalogs')
if(process.argv[2]){
 const base=new URL(process.argv[2])
 assert.ok(['localhost','127.0.0.1','api'].includes(base.hostname)&&base.protocol==='http:')
 const response=await fetch(new URL('/open/catalog',base),{signal:AbortSignal.timeout(7000),redirect:'error'})
 assert.equal(response.status,200)
 const {jobs,error}=parseCatalog(await response.json())
 assert.ok(jobs.length,'Expected vacancies on a seeded test instance')
 for(const j of jobs){
  for(const field of Object.keys(j))assert.ok(Object.hasOwn(schemas.Job.properties,field),'Unexpected field '+field)
  for(const field of schemas.Job.required)assert.ok(Object.hasOwn(j,field),'Missing field '+field)
 }
 console.log('OK: /open/catalog, jobs =',jobs.length,'fallback =',Boolean(error))
 if(process.argv.includes('--ssr')){
  const res=await fetch(new URL('/vacancies/'+jobs[0].id,base),{signal:AbortSignal.timeout(15000)})
  assert.equal(res.status,200)
  const html=await res.text()
  assert.match(html,/<script[^>]+application\/ld\+json[^>]*>[^<]*JobPosting/)
  assert.match(html,/<h1[^>]*>[^<]+<\/h1>/)
  console.log('OK: Next.js vacancy markup and JobPosting in initial HTML')
 }
}
