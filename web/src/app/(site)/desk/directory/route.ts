import {getPayload} from 'payload'
import config from '@payload-config'
import {headers} from 'next/headers'

export const dynamic='force-dynamic'
export async function GET(){
 const p=await getPayload({config})
 const {user}=await p.auth({headers:await headers()})
 if(!user?.roles?.some((r:string)=>r==='recruiter'||r==='super-admin'))return new Response(null,{status:403})
 const rows=await p.find({collection:'users',overrideAccess:true,depth:0,pagination:false,sort:'id',select:{email:true,roles:true}})
 const staff=rows.docs.map((u:any)=>({id:u.id,email:u.email,roles:u.roles.filter((r:string)=>['recruiter','super-admin'].includes(r))})).filter(u=>u.roles.length)
 return Response.json({staff,defaultOwner:staff.find(u=>u.roles.includes('super-admin'))?.id},{headers:{'Cache-Control':'private, no-store'}})
}
