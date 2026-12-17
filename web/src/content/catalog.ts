// Shared boundary for server-rendered pages, the browser and contract tests.
export type Job={
 id:string,title:string,dir:number,skills:string,city:string,body:string,conditions:string,
 date:string,url:string,format:string,type:string,exp:string,salary?:string,manual?:boolean,meta?:Record<string,string>
}
export type Catalog={jobs:Job[],remote?:boolean,last:string|null,error:string}
export function parseCatalog(data:any):Catalog {
 if(!Array.isArray(data?.jobs)||typeof data.error!=='string'||
    !(data.last===null||typeof data.last==='string'&&Number.isFinite(Date.parse(data.last))))
  throw Error('Invalid catalog envelope')
 const seen=new Set<string>()
 for(const j of data.jobs){
  if(!j||typeof j.id!=='string'||!/^[1-9]\d*$/.test(j.id)||seen.has(j.id)||
     !['title','city','skills','exp','body','conditions','date','url','type','format'].every(k=>typeof j[k]==='string')||
     !j.title.trim()||![-1,0,1,2,3].includes(j.dir)||!['full','part','project','probation',''].includes(j.type)||
     !['office','remote','hybrid',''].includes(j.format)||(j.date&&!Number.isFinite(Date.parse(j.date)))||(j.salary!==undefined&&typeof j.salary!=='string')||
     (j.url&&j.url!=='https://tele2.sobes.kz/vacancy/'+j.id))
   throw Error('Invalid catalog entry '+seen.size)
  seen.add(j.id)
 }
 return data
}
