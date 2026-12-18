// Shared by Next, browser navigation and the editorial preview.
const SEO_LANGUAGE_SUFFIXES = ['', 'Kk', 'En']
const SEO_DESCRIPTION_LIMIT = 160

export function seoFields(values: any = {}) {
    const fields: Record<string, string> = {}
    for (const suffix of SEO_LANGUAGE_SUFFIXES) {
        for (const name of ['seoTitle', 'seo']) {
            const key = name + suffix
            fields[key] = typeof values[key] === 'string' ? values[key].trim().replace(/\s+/g, ' ') : ''
        }
    }
    return fields
}

function truncateDescription(text: string) {
    if (text.length <= SEO_DESCRIPTION_LIMIT) return text
    return text.slice(0, SEO_DESCRIPTION_LIMIT - 1).replace(/\s+\S*$/, '').trimEnd() + '…'
}

export function searchMeta(kind: string, entry: any, custom: any = {}, language = 'RU') {
    const suffix = language === 'KK' ? 'Kk' : language === 'EN' ? 'En' : ''
    const fields = seoFields(custom)
    const title = String(entry.title || '').trim()
    const isJob = kind === 'job'
    const heading = isJob ? [title, entry.city].filter(Boolean).join(' · ') : title
    const source = isJob
        ? entry.body || entry.conditions || entry.skills || heading
        : entry.intro || entry.body || title
    const summary = String(source).replace(/^##\s*/gm, '').replace(/\s+/g, ' ').trim()
    return {
        title: fields['seoTitle' + suffix] || fields.seoTitle || (heading ? heading + ' | Tele2 Space' : 'Tele2 Space'),
        description: fields['seo' + suffix] || fields.seo || truncateDescription(summary)
    }
}
