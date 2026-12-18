import {getPayload} from 'payload'
import config from '@payload-config'
import {headers} from 'next/headers'

const STAFF_ROLES = ['recruiter', 'super-admin']

export const dynamic = 'force-dynamic'

export async function GET() {
    const payload = await getPayload({config})
    const {user} = await payload.auth({headers: await headers()})
    if (!user?.roles?.some((role: string) => STAFF_ROLES.includes(role))) {
        return new Response(null, {status: 403})
    }
    const users = await payload.find({
        collection: 'users',
        overrideAccess: true,
        depth: 0,
        pagination: false,
        sort: 'id',
        select: {email: true, roles: true}
    })
    const staff = users.docs
        .map((member: any) => ({
            id: member.id,
            email: member.email,
            roles: member.roles.filter((role: string) => STAFF_ROLES.includes(role))
        }))
        .filter(member => member.roles.length)
    const defaultOwner = staff.find(member => member.roles.includes('super-admin'))?.id
    return Response.json({staff, defaultOwner}, {headers: {'Cache-Control': 'private, no-store'}})
}
