import fs from 'node:fs'

// Keep the previously shared local URL and any saved copy changes.
// Selection and comments belong to the browser. No editing UI or event interception.
function withSavedCopy(args) {
  const [content,copy]=args
  try {
    const draft=JSON.parse(localStorage.getItem('space-v7-editor-03')||'{}')
    function restore(object,prefix,fields){
      if (!object) return
      for (const field of fields) {
        const value=draft[prefix+'.'+field]
        if(typeof value!=='string')continue
        if(['hero','cover'].includes(field)&&!/^data:image\/(webp|png|jpeg);base64,/i.test(value))continue
        object[field]=value
      }
    }
    restore(content.home,'0.home',['title','subtitle','cta','hero','evp','benefits','seoTitle','seo','jobsTitle','jobsSeo'])
    restore(content.posts[0],'0.posts.0',['title','intro','cover','body'])
    restore(copy,'1',['about'])
  } catch {}
  return args
}
const site=fs.readFileSync('dist/Tele2-Space-v7.html','utf8')
const start=site.lastIndexOf('mountPortal(...[')
const end=site.lastIndexOf(')</script>')
if(start<0||end<=start)throw Error('Missing portal entry')
const preview=site.slice(0,start)+withSavedCopy.toString()+'\nmountPortal(...withSavedCopy('+site.slice(start+'mountPortal(...'.length,end)+')'+site.slice(end)
fs.writeFileSync('dist/Tele2-Space-v7-Edit.html',preview)
