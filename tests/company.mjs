import fs from 'node:fs'
import assert from 'node:assert/strict'
import {benefitsHTML,companyHTML} from '../web/src/content/layout.ts'
const read=file=>JSON.parse(fs.readFileSync('web/src/content/'+file+'.json','utf8'))
const home=read('home'),copy=read('copy')
const benefits=benefitsHTML(home.benefits),page=companyHTML(home,copy)
assert.equal(benefits.split('<article').length-1,7)
assert.ok(page.includes(benefits)&&page.includes(copy.office))
const content=page.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ')
for(const row of [...copy.culture,...copy.ben]){
 for(const text of row)for(const sentence of text.split(/(?<=[.!?])\s+/))assert.ok(content.includes(sentence.trim()),sentence)
}
assert.ok(!benefitsHTML('<input>|Example. <script>alert()</script>').includes('<script>'))
console.log('OK: benefits, culture and office copy in server HTML, escaped CMS text')
