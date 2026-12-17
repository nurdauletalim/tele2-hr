import http from 'node:http'
import fs from 'node:fs'
import {previewAPI} from './preview-api.mjs'
const api=previewAPI()
const rehearsal=process.argv.includes('--rehearsal')
const [site,team]=rehearsal?[4187,4188]:[4177,4178]
for(const [port,file] of [[site,'dist/Tele2-Space-v7-Edit.html'],[team,'dist/Tele2-Team-v7.html']]){
 const server=http.createServer((req,res)=>{
  if(req.headers.host==='127.0.0.1:'+port&&/^\/(open|private)\//.test(req.url))return api(req,res,port===team)
  if(req.headers.host!=='127.0.0.1:'+port||!['GET','HEAD'].includes(req.method)||(req.url!=='/Example-CV.pdf'&&req.url.split('?')[0]!=='/'&&!(port===site&&/^\/(about|vacancies(\/[1-9][0-9]*)?|blog(\/[a-z0-9-]+)?)$/.test(req.url.split('?')[0])))){res.writeHead(404);return res.end()}
  if(req.url==='/Example-CV.pdf'){
   res.writeHead(200,{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="Example-CV.pdf"'})
   return res.end(fs.readFileSync('tests/Example-CV.pdf'))
  }
  fs.readFile(file,'utf8',(err,content)=>{
   if(err){res.writeHead(503);return res.end()}
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'})
   res.end(content.replaceAll('127.0.0.1:4177','127.0.0.1:'+site).replaceAll('127.0.0.1:4178','127.0.0.1:'+team))
  })
 })
 server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))
}
