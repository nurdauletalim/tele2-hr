import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
import vm from 'node:vm'
const code=stripTypeScriptTypes(readFileSync('web/src/ui/theme.ts','utf8')).replace('export function','function')
const prefs=new Map()
function load(blocked=false){
 const root={dataset:{}},control={},events={}
 const env={
  document:{documentElement:root,querySelector:()=>({setAttribute(k,v){control[k]=v}})},
  window:{addEventListener(k,f){events[k]=f}},
  localStorage:{
   getItem:k=>{if(blocked)throw Error('Disabled');return prefs.get(k)},
   setItem:(k,v)=>{if(blocked)throw Error('Disabled');prefs.set(k,v)}
  }
 }
 const theme=vm.runInNewContext(code+'\nmountTheme({})',env)
 return {root,control,events,theme}
}
const page=load()
assert.equal(page.root.dataset.theme,'light')
assert.match(page.theme.button(),/aria-checked="false"/)
page.theme.toggle()
assert.equal(page.control['aria-checked'],'true')
assert.equal(page.root.dataset.theme,'dark')
assert.match(page.theme.button('KK'),/Қараңғы тақырып/)
const saved=load()
assert.match(saved.theme.button('EN'),/aria-checked="true".*Dark mode/)
saved.theme.toggle()
assert.equal(load().root.dataset.theme,'light')
page.events.storage({key:'tele2-v7-theme',newValue:'light'})
assert.equal(page.control['aria-checked'],'false')
const privatePage=load(true)
privatePage.theme.toggle()
assert.equal(privatePage.root.dataset.theme,'dark')
console.log('OK: light default, accessible switch, saved mode, locales, tab sync and storage fallback')
