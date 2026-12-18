import {authorized} from '@/content/read'
import {Team} from '@/components/Team'

export const dynamic = 'force-dynamic'

export default async function Page() {
    const user = await authorized()
    return <Team roles={user.roles || []} />
}
