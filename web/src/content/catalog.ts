// Shared boundary for server-rendered pages, the browser and contract tests.
export type Job = {
    id: string
    title: string
    dir: number
    skills: string
    city: string
    body: string
    conditions: string
    date: string
    url: string
    format: string
    type: string
    exp: string
    salary?: string
    manual?: boolean
    meta?: Record<string, string>
}

export type Catalog = {
    jobs: Job[]
    remote?: boolean
    last: string | null
    error: string
}

const JOB_TEXT_FIELDS = ['title', 'city', 'skills', 'exp', 'body', 'conditions', 'date', 'url', 'type', 'format']
const JOB_DIRECTIONS = [-1, 0, 1, 2, 3]
const EMPLOYMENT_TYPES = ['full', 'part', 'project', 'probation', '']
const WORK_FORMATS = ['office', 'remote', 'hybrid', '']

const isDate = (value: string) => Number.isFinite(Date.parse(value))

function isCatalogEnvelope(data: any) {
    return Array.isArray(data?.jobs) && typeof data.error === 'string' &&
        (data.last === null || typeof data.last === 'string' && isDate(data.last))
}

function hasValidFields(job: any) {
    return JOB_TEXT_FIELDS.every(field => typeof job[field] === 'string') &&
        !!job.title.trim() &&
        JOB_DIRECTIONS.includes(job.dir) &&
        EMPLOYMENT_TYPES.includes(job.type) &&
        WORK_FORMATS.includes(job.format) &&
        !(job.date && !isDate(job.date)) &&
        (job.salary === undefined || typeof job.salary === 'string') &&
        !(job.url && job.url !== 'https://tele2.sobes.kz/vacancy/' + job.id)
}

export function parseCatalog(data: any): Catalog {
    if (!isCatalogEnvelope(data)) throw Error('Invalid catalog envelope')
    const seen = new Set<string>()
    for (const job of data.jobs) {
        const validId = !!job && typeof job.id === 'string' && /^[1-9]\d*$/.test(job.id) && !seen.has(job.id)
        if (!validId || !hasValidFields(job)) throw Error('Invalid catalog entry ' + seen.size)
        seen.add(job.id)
    }
    return data
}
