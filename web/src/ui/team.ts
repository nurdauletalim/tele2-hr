import {storyText} from '../content/layout'
import {mountTheme} from './theme'
import {seoFields, searchMeta} from '../content/seo'

const DEMO_STORAGE_KEY = 'team-demo7'
const LOCAL_DESK_ORIGIN = 'http://127.0.0.1:4178'
const LOCAL_SITE_ORIGIN = 'http://127.0.0.1:4177'
const POSTS_QUERY = 'posts?draft=true&depth=1&sort=-updatedAt'
const AUTHORS_QUERY = 'authors?depth=1&sort=name'
const MAX_IMAGE_BYTES = 2 * 1024 * 1024
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const PASSING_SHARE = 0.75
const OUTDATED_STORY_COVER = 'data:image/webp;base64,UklGRqTRAQBXRUJQVlA4IJjRAQBQEQmdASpiBHoFPj0ejEUi'

const ROLE_NAMES = {'super-admin': 'Super Admin', recruiter: 'Recruiter', editor: 'Editor'}
const STAGE_NAMES = {new: 'Новый', short: 'Шорт-лист', interview: 'Интервью', hold: 'В резерве'}
const FINDING_LABELS = {example: 'Есть пример', missing: 'Нет упоминания', clarify: 'Уточнить'}
const VACANCY_STATUSES = {active: 'Активна', closed: 'Закрыта'}
const WORK_FORMAT_LABELS = {office: 'Офис', hybrid: 'Гибрид', remote: 'Удалённо'}
const EMPLOYMENT_LABELS = {full: 'Полная', part: 'Частичная'}
const DIRECTIONS = ['IT и Data', 'Сеть и технологии', 'Бэк-офис', 'Клиентский сервис']
const CANDIDATE_ORDERS = {newest: 'Сначала новые', oldest: 'Сначала старые'}
const REVIEW_ORDERS = {best: 'Сначала больше совпадений', least: 'Сначала меньше совпадений'}
const RESPONSE_FILTERS = {'': 'Все', some: 'Есть', none: 'Нет', desc: 'Больше', asc: 'Меньше'}
const SECTIONS = {
    inbox: {title: 'Вакансии', icon: 'BriefcaseBusiness'},
    content: {title: 'Контент', icon: 'BookOpen'},
    authors: {title: 'Авторы', icon: 'UserRound'},
    users: {title: 'Команда', icon: 'Users'},
}

const WORDMARK = '<span class="wordmark"><img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAATQAAABQCAYAAACXk4lnAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAOdEVYdFNvZnR3YXJlAEZpZ21hnrGWYwAACbJJREFUeAHtne+V2zYWxW/27PfMVjBIBZ5UYKaCna3A2goyriByBbEriFJBnApMV5BxBYErSKaD8IZEyKFFCqQACoDu7xwccgRqqD/k1XsPDw9fQYgyeWja90cet4Pt56bVTXts2p9Ig13TfmzaDcRSvvs3hMgT07T7pr1s2h1aAfjYPYbubzPxvCE/dFuK2s9Ne49e9C6BgcRsNRI0kRsVWhGqjvR9jfXcdY3W0aFpb3BZYRMr+BeEyIOqaR+6ViEuu6b9jt56E5kgQROpQ/eLVtMWQjZmj1bYDEQWSNBEylRN+w1tgN8Hg/CY7jXcQySPYmgiJAatReWC2hw5fMQ6OEL5FmnA9/NL075DOyoqEkWCJpZi0AbPub0d/T2mRisCS2Hsao/0oKh9Cw0WJIsETRyDFokb9TslWqFJVcwIP5efsE6kxQZI0AThjepyuipcLgheIV0xc1RoY3qpuMNigAStbFw8q0LvIrokVFoZtjvuD1weg9b6Ofd/bAGtyAPSmV0gOiRoZeCy4ilWL7CtixgKioRBHvDzppW2h0gKCVq+0EV8hfyE6xi7ruWEG4WVlZYQykPLFwoZRc0gf0Jm5Btsg7PSREJI0MSl2SFfUX4JkRQSNHFpcp4vWUGVMZJCMbT1GHyZYMqL+x3aEjTiNDFc5q1jWhX0fSeDBO00Br1wvRjsT/0y/wzhyyuExaIXNO7X6NNUYmEgkuGaBc3laPGC501Qj/ppPfwCEQuXzBuSN4P9Q9eIQV9HzSAsLyCS4RoEzaD/lZ7L0fo/+hsAUGwkNhXC8hrPv78htuur0ZYhMgjHfyCSoRRBGyaWcnuL066huCz/RRgYv6KYWY9jecz/0JYDCsU5VXJFYHISNIPe0uI+3UQ3n46uYQWRE3c4nwNay3oJj2jjnKHjd+I5vD8tnpePMogc00xN0MbzDrmdyoS30AThXHGxy3N5g3XQqitR0B6a9oTwLJljW6Md6ed2asS5Qpt/yO9g7gfJVSv25hKCNiwAaEd9dAUMRC5Y9EUcn9AvB+e2Uxd0CDGrsb4u2dapHVtByzPGe/MRNIvW9fdJYam7RgGee70GiQiaT0zLNu2b0fMMRErYQfuM5wJmsZ4QLscniDGXEmpeD4xNWiwj+Os9R9CGaQ8GfjlaIk2GBQudZWURjxAWmo8lMEXI69MiDSwuA8WM108SVq+PoBn4l1wWeVIjPyzWYxCOVCxFi+2xaC2zZFx4J2hT9bSG8S4hQmFwPhbrCZUyQh6RBjEGA06R3GLMFDRWK5VoiWvBIGyKTyqCtvXrsJhOZL4YrLYhMRPXRIVwuNHcFNj6daxNmYmKJqeLayNkuaKPSAd7ov8e04MxwyR133MdFhxPo2mHNpzFc31CJOtOgiauidCT088ZaQ3NKQuNgjaVTGyxTNDqBcfyvMxjG3uCN4iQGH+tguZSE5zLwByrGiIX1sSLDMIuamKR1jWzZQxtiWXKH5GbiccPCOwqlyhowzwqtmFCqMXzmlkiHSz674jbp8H+n6P+NZy7RN6Y1OrenXtNmwXH+oqnwbSbS5F7QOCVs0oRtNfd1kJilQNv0a+Y5FpMdghfvOCAdLAex8xVBTFN+x3++Ara/Yl+usC3M/2LByxLEbQtze1rZZiTaLqtc9uXsuX3ZRB+3YID0sq/sh7HGLSTxh/x5egs+2hJcdGXUyJk4c+pRWQMAi9fuKWgOXeBH+YnSIRSwk1hc8nUt+iTrW8wnWB9wPLyPVtDV9MgLKmlLPgk1c5NT7Jo44G0mg3az6yaOdaXxRbWuYQUtGOBdot+IrNcwXShu7H5xbcBtMwqhOWAxLLj4fd6fO8/i1b89jjfsjWjv7/BMgzaCsPe+AqaAu1lU6KYcWXzPcKTYkKpRXj23Taku24RGQram4kTz4nVsNKGa2bQ/x5yKcXlYLD5LcKT3NzFjljGxB7tff49MoGCtvc8loXWDPwqbVhI0MRloJgdEB6LOBZfCGJ6R3u0n6mz4i0SZsnK6Q+IszCsEKHgj20My4y8RrrEFDT+73fIhCWCljtu1E6UCa0IBpBjxAN5Q79HutAlpLFR4fj752OMhXExoQ9dm8rgP0bK7/0ZpeShOTfYidbXg333uPvyOIJTQ5RELDeTWKTrajru8Tx/zGUa2EH/WLwqtPeGT9qNHewvWYd084HCUgSN8b0K4hqJKWYkmfLSC7jzPG4HP0FzWQ4UxSXrkH5a8FqCoGobImdii1mqo5pDLOZfY4V5DPzz2JaGbWgpDit8fBj1BY9LStBErsQWM8bN9kgfiu5hpp8iUs30L7U+DVph83neONOhGuxHKRl+TYMCohxiixlvxAeUwVwisHMll2I8j6sxHa+2iIAETeRGbDGzaFcyyoVTI5U1pkVlyejl8DwV/JkS1Ch5qnI5RU7EFjNaKxwEsMgH43EMA/9M2RgG6Gv4T+MyeC5oXDXrrd9T/z4P53DS4mXRA37GT4iUaSBBE7nAXKtYSbMkRzEjLzyOsU37Fn360lJXczxSWcE/jubOv4kLL5dT5ACTQGOKGeGIWxQ3KDKu5JMPLjdtadzs2DqmScYYZaEJYkfb8T75PHjclYmyiA9zDGPfPHTJDsgTilmFeNn8BseLMNJiPiDBhYaFWFqnaitYaHCHuOQsZg6KfixB+3Hi8ZuuL6kBFLmcIkV4s/wGiZkvBtPCcw78Qbmf6WdfUq6nBE2kBsWMyaB3iEspYuZ4QDhxcd/BzuNYCukrJMK1CJoLhtZQZd3UGacXxKA0MXNQXM5dQ6FCax1XC55zwPLKthVOL8iymFJiaPTjp0Z6LEQuzC3OEQpOaTqgXHZdO6BdO7T2eA7vHYoLLa0K69h3533XnfNx4jz8sXJrPTxifoTWd/T2H0oRtLVTOEQ68CLfIS4WeczPDMGua25Emu0J/b1i0FbOuMOy1I85DPpY3jhFxE1sH56H5w26ALRGOUUKUMz2iEuN1tW8th8+l9ZRYVucNbYpEjRxaXjhf4U4qynZwbaGKB4Jmrg0tJj2yAM3dWiMQh6JIEETOWBGf4+F5ZjQjJ9ze6L/1DnmoHW5h7g4qQmaq4op0sUsOHbKcnlo2kt8GSRecw4h/kGCJogrjexj+SyhRlvBYohBnKx2IeRyRsTl9jhMt3UrUuFI3xwfEc+tqSBEAZQiaAb9TWkGj58SD9dn0ZaPsQhH6BwbCyHELCUtY3eP9VB8fkXZGeRCFE8pczkVdxNCqNqGEKIcJGhCiGKQoAkhikGCJoQoBgmaEKIYJGhCiGKQoAkhikGCJoQoBgmaEKIYJGhCiGKQoAkhiuEvX6vohYx1d3MAAAAASUVORK5CYII=" alt="Tele2"></span>'

function escapeHtml(value: unknown) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
}

function optionTag(value: unknown, label: unknown, selected: boolean) {
    return `<option value="${escapeHtml(value)}"${selected ? ' selected' : ''}>${escapeHtml(label)}</option>`
}

function optionsHtml(choices: object, selected: unknown) {
    return Object.entries(choices).map(([value, label]) => optionTag(value, label, String(selected) === value)).join('')
}

function formatDateTime(value: string | Date) {
    return new Date(value).toLocaleString('ru-RU', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'})
}

function initials(text: string) {
    return escapeHtml(text.slice(0, 2).toUpperCase())
}

function formText(params: FormData, name: string) {
    return String(params.get(name) || '').trim()
}

function mediaUrl(media: any) {
    if (typeof media === 'string') return media
    return media?.filename ? '/api/media/file/' + encodeURIComponent(media.filename) : ''
}

function isAcceptedImage(file: File) {
    return file.size <= MAX_IMAGE_BYTES && IMAGE_TYPES.includes(file.type)
}

function vacancyState(vacancy: any) {
    return vacancy.closed ? 'closed' : 'active'
}

function isFeedVacancy(vacancy: any) {
    return !vacancy.archived && !vacancy.manual
}

function isPublicPost(post: any) {
    return post._status === 'published' && !post.hiddenFromSite
}

function countByState(findings: any[], state: string) {
    return findings.filter(finding => finding.state === state).length
}

function visibilityLabel(hiddenFromSite: boolean) {
    return hiddenFromSite ? 'Показать на сайте' : 'Скрыть с сайта'
}

function readingMinutes(text: string) {
    return Math.max(1, Math.ceil(text.split(/\s+/).length / 180))
}

function requestErrorMessage(status: number) {
    if (status === 403) return 'Нет доступа. Обнови страницу.'
    if (status === 409) return 'Запись уже изменилась. Обнови страницу.'
    return 'Не удалось сохранить изменения или получить данные. Проверь поля и повтори попытку.'
}

export function mountTeam(roles: string[], icons: any, demo?: any) {
    const app = document.querySelector('#app') as HTMLElement
    const dialog = document.querySelector('#modal') as HTMLDialogElement
    const abort = new AbortController()
    const signal = abort.signal
    const theme = mountTheme(signal)

    // "connected" demo talks to the local preview API; "localOnly" keeps everything in localStorage.
    const connected = !!demo && location.origin === LOCAL_DESK_ORIGIN && typeof fetch === 'function'
    const localOnly = !!demo && !connected
    const pairedWithLocalSite = !!demo && location.origin === LOCAL_DESK_ORIGIN

    let section = hasRole('recruiter') ? 'inbox' : 'content'
    let jobScope = 'mine'
    let openJobId = ''
    let selectedId = 0
    let currentUserId = 1
    let currentEmail = ''
    let notice = ''
    let busy = false
    let remoteFeed = false
    let users: any[] = demo?.users || []
    let applications: any[] = demo?.apps || []
    let analyses: Record<string, any[]> = {}
    let jobs: any[] = demo?.jobs || []
    let owners: any[] = []
    let posts: any[] = demo?.posts || []
    let authors: any[] = demo?.authors || []
    let jobSeo: Record<string, any> = {}
    let defaultOwnerId = 1
    let reviewedJobs: Record<string, boolean> = {}
    let candidateFilters = blankCandidateFilters()
    let reviewOrder = 'best'
    let vacancyFilters = blankVacancyFilters()

    if (demo) {
        restoreDemoState()
        if (!owners.length) {
            owners = jobs.map((vacancy, index) => ({
                job: vacancy.id,
                staff: vacancy.id === '56045' ? 2 : [1, 2, 4][index % 3],
            }))
        }
        currentUserId = users.some(user => user.id === 1) ? 1 : users[0].id
        roles = users.find(user => user.id === currentUserId).roles
    }

    function blankCandidateFilters() {
        return {query: '', stage: '', order: 'newest'}
    }

    function blankVacancyFilters() {
        return {query: '', staff: '', status: '', responses: ''}
    }

    function hasRole(role: string) {
        return roles.includes('super-admin') || roles.includes(role)
    }

    function isRecruiter(user: any) {
        return user.roles.some(role => ['super-admin', 'recruiter'].includes(role))
    }

    function icon(name: string) {
        const shapes = (icons[name] || []).map(([tag, attrs]) => {
            const attributes = Object.entries(attrs).map(([key, value]) => key + '="' + value + '"').join(' ')
            return '<' + tag + ' ' + attributes + '/>'
        })
        return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
            'stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            shapes.join('') + '</svg>'
    }

    function actionButton(action: string, label: string, className = '') {
        return `<button type="button" class="${className}" data-action="${action}">${label}</button>`
    }

    function adminLink(path: string, title: string) {
        return `<a class="ts-route" href="${path}">${title}${icon('ExternalLink')}</a>`
    }

    function sectionHeader(title: string, action: string, label: string) {
        const button = actionButton(action, icon('Plus') + ' ' + label, 'ts-main')
        return `<div class="ts-row ts-tools"><h2>${title}</h2>${button}</div>`
    }

    function userOptions(list: any[], selectedUserId: unknown) {
        return list.map(user => optionTag(user.id, user.email, user.id === selectedUserId)).join('')
    }

    function restoreDemoState() {
        try {
            const saved = JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY) || 'null')
            if (saved?.users?.length) {
                applications = saved.apps
                users = saved.users
                posts = saved.posts || posts
                // Saves made before author photos existed get the bundled photo of the sample author.
                authors = (saved.authors || authors).map((author: any) => {
                    if (author.id !== 'a1' || author.photo !== undefined) return author
                    return {...author, photo: demo.authors.find(sample => sample.id === 'a1')?.photo}
                })
                owners = saved.owners || []
                jobSeo = saved.jobSEO || {}
                if (!connected) {
                    const closedIds = saved.hidden
                    const feed = jobs.map(vacancy => ({...vacancy, closed: closedIds?.includes(vacancy.id) || false}))
                    jobs = [...(saved.manual || []), ...feed]
                }
            }
        } catch {
            // An unreadable save falls back to the bundled sample data.
        }
        // Older saves carry an outdated cover of the sample story.
        for (const post of posts) {
            if (post.id === 'story1' && post.cover?.startsWith(OUTDATED_STORY_COVER)) {
                post.cover = demo.posts.find(sample => sample.id === post.id)?.cover || post.cover
            }
        }
    }

    function saveDemoState() {
        if (!demo) return
        try {
            localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify({
                apps: applications.filter(application => !application.live),
                users,
                posts,
                authors,
                owners,
                jobSEO: jobSeo,
                hidden: connected ? [] : jobs.filter(job => job.closed && isFeedVacancy(job)).map(job => job.id),
                manual: connected ? [] : jobs.filter(vacancy => vacancy.manual),
            }))
        } catch {
            throw new Error('Не удалось сохранить данные в браузере. ' +
                'Проверь свободное место или уменьши размер обложки.')
        }
    }

    async function request(path: string, body?: any, method = 'POST') {
        const init: RequestInit = {cache: 'no-store', signal}
        if (body !== undefined || method === 'DELETE') {
            init.method = method
            if (body instanceof FormData) {
                init.body = body
            } else if (body !== undefined) {
                init.headers = {'Content-Type': 'application/json'}
                init.body = JSON.stringify(body)
            }
        }
        const response = await fetch(path, init)
        if (response.status === 401) {
            location.href = '/login'
            throw new Error('Войди в панель ещё раз.')
        }
        if (!response.ok) throw new Error(requestErrorMessage(response.status))
        return response.status === 204 ? null : response.json()
    }

    function upsert(collection: string, id: unknown, body: any, query = '') {
        return request('/api/' + collection + (id ? '/' + id : '') + query, body, id ? 'PATCH' : 'POST')
    }

    async function fetchAll(resource: string) {
        const separator = resource.includes('?') ? '&' : '?'
        let docs: any[] = []
        for (let page = 1; ; page++) {
            const result = await request('/api/' + resource + separator + 'limit=100&page=' + page)
            docs = docs.concat(result.docs)
            if (!result.hasNextPage) return docs
        }
    }

    function ownerOf(jobId: string) {
        const assignedId = owners.find(owner => owner.job === jobId)?.staff ??
            jobs.find(vacancy => vacancy.id === jobId)?.staff
        return users.find(user => user.id === assignedId && isRecruiter(user)) ||
            users.find(user => user.id === defaultOwnerId && isRecruiter(user)) ||
            users.find(isRecruiter)
    }

    function scopedJobs() {
        return jobs.filter(vacancy => (ownerOf(vacancy.id)?.id === currentUserId) === (jobScope === 'mine'))
    }

    function responsesTo(jobId: string) {
        return applications.filter(application => application.job === jobId)
    }

    function renderProfile() {
        const account = demo ? users.find(user => user.id === currentUserId)?.email : currentEmail
        const roleNames = roles.map(role => ROLE_NAMES[role]).join(' + ')
        const badge = `<span class="ts-avatar">${initials(account || '')}</span>` +
            `<span><b>${escapeHtml(account)}</b><small>${roleNames}</small></span>`
        if (!demo) return '<div class="ts-profile">' + badge + '</div>'
        const options = userOptions(users, currentUserId)
        const switcher = `<select id="ts-view" aria-label="Текущий пользователь">${options}</select>`
        return '<div class="ts-profile">' + badge + icon('ChevronDown') + switcher + '</div>'
    }

    function renderFinding(finding: any) {
        const quote = finding.quote ? `<p>«${escapeHtml(finding.quote)}»</p>` : ''
        return '<div class="ts-finding"><div class="ts-row">' +
            `<b>${escapeHtml(finding.skill)}</b>` +
            `<small class="ts-pill ${escapeHtml(finding.state)}">${FINDING_LABELS[finding.state]}</small>` +
            `</div>${quote}<div>${escapeHtml(finding.question)}</div></div>`
    }

    function renderAnalysis(application: any) {
        const findings = analyses[application.id]
        const actionLabel = findings ? 'Повторить разбор' : 'Сравнить с вакансией'
        const action = application.cv ? actionButton('review', actionLabel, 'ts-main') : ''
        let body: string
        if (!application.cv) {
            body = application.ext
                ? '<p>Резюме доступно для ручного просмотра. В демо AI работает только с учебными профилями.</p>'
                : '<p>Оставлен только email. Для сравнения нужен пример опыта.</p>'
        } else if (!findings) {
            body = '<p>Проверим каждое требование вакансии и предложим вопросы для интервью.</p>'
        } else {
            body = findings.map(renderFinding).join('')
        }
        const heading = `<strong>${icon('Sparkles')} AI-разбор</strong>`
        return `<div class="ts-ai"><div class="ts-row">${heading}${action}</div>${body}</div>`
    }

    function visibleCandidates(list: any[]) {
        const query = candidateFilters.query.trim().toLowerCase()
        const direction = candidateFilters.order === 'oldest' ? 1 : -1
        return list
            .filter(application => (!candidateFilters.stage || application.stage === candidateFilters.stage) &&
                application.email.toLowerCase().includes(query))
            .sort((a, b) => direction * (new Date(a.at).getTime() - new Date(b.at).getTime() || a.id - b.id))
    }

    function renderCandidateToolbar() {
        const stages = optionsHtml({'': 'Все этапы', ...STAGE_NAMES}, candidateFilters.stage)
        const orders = optionsHtml(CANDIDATE_ORDERS, candidateFilters.order)
        return '<div class="candidate-tools">' +
            '<label>Email кандидата<input type="search" data-candidate="query" placeholder="Поиск по email" ' +
            `value="${escapeHtml(candidateFilters.query)}"></label>` +
            `<label>Этап отбора<select data-candidate="stage">${stages}</select></label>` +
            `<label>Дата отклика<select data-candidate="order">${orders}</select></label>` +
            '<button type="button" title="Сбросить фильтры" aria-label="Сбросить фильтры откликов" ' +
            `data-action="resetCandidates">${icon('X')}</button></div>`
    }

    function onCandidateFilter(event: any) {
        const field = event.target.dataset?.candidate
        if (!openJobId || !hasRole('recruiter') || busy || !field || !Object.hasOwn(candidateFilters, field)) return
        if (candidateFilters[field] === event.target.value) return
        candidateFilters[field] = event.target.value
        const vacancy = jobs.find(job => job.id === openJobId)
        if (!vacancy) return
        const visible = visibleCandidates(responsesTo(openJobId))
        selectedId = visible[0]?.id || 0
        const results = app.querySelector?.('#candidate-results')
        if (!results) {
            render()
            return
        }
        // Re-render only the results so the filter input keeps focus while typing.
        results.innerHTML = renderCandidateGrid(vacancy, visible)
        for (const line of app.querySelectorAll('.review-line')) {
            line.classList.toggle('current', line.getAttribute('data-action') === 'inspect:' + selectedId)
        }
    }

    function matchScore(application: any) {
        const findings = analyses[application.id]
        return findings?.length ? countByState(findings, 'example') / findings.length : null
    }

    function orderByMatch(list: any[]) {
        return [...list].sort((a, b) => {
            const scoreA = matchScore(a)
            const scoreB = matchScore(b)
            if (scoreA === null || scoreB === null) return Number(scoreA === null) - Number(scoreB === null)
            return reviewOrder === 'best' ? scoreB - scoreA : scoreA - scoreB
        })
    }

    async function analyse(application: any) {
        if (!hasRole('recruiter') || !application?.cv || application.job !== openJobId) {
            throw new Error('Нет тестового профиля.')
        }
        const findings = demo ? demo.analysis[application.id] : await request('/private/review', {id: application.id})
        if (!Array.isArray(findings)) throw new Error('Не удалось проверить профиль.')
        analyses[application.id] = findings
    }

    async function analyseAll() {
        const isOpen = jobs.some(vacancy => vacancy.id === openJobId && !vacancy.closed)
        if (!isOpen || !hasRole('recruiter') || busy) return
        const eligible = applications.filter(application => application.job === openJobId && application.cv)
        if (!eligible.length) return
        busy = true
        let failed = 0
        try {
            for (const [index, application] of eligible.entries()) {
                notice = 'Сравниваем профили с вакансией · ' + (index + 1) + ' из ' + eligible.length
                render()
                delete analyses[application.id]
                try {
                    await analyse(application)
                } catch {
                    failed++
                }
                if (signal.aborted) return
            }
            reviewedJobs[openJobId] = true
            notice = failed ? 'Не удалось проверить профилей — ' + failed + '. Повтори разбор.' : ''
        } finally {
            busy = false
            if (!signal.aborted) render()
        }
    }

    function renderVerdict(findings: any[]) {
        if (!findings?.length) return '<span class="review-verdict">Нет данных для оценки</span>'
        const examples = countByState(findings, 'example')
        const unclear = countByState(findings, 'clarify')
        const required = Math.ceil(findings.length * PASSING_SHARE)
        let style = 'no'
        let label = 'Пока не проходит'
        if (examples >= required) {
            style = 'yes'
            label = 'Проходит'
        } else if (examples + unclear >= required) {
            style = 'check'
            label = 'Нужно уточнить'
        }
        return `<span class="review-verdict ${style}">${label} · ${examples} из ${findings.length}</span>`
    }

    function renderReviewLine(application: any) {
        const findings = analyses[application.id]
        let problem = ''
        if (!application.cv) problem = application.ext ? 'Проверить вручную' : 'Без резюме'
        else if (!findings) problem = 'Ошибка разбора'
        const result = problem ? `<span class="review-verdict">${problem}</span>` : renderVerdict(findings)
        const counts = problem ? '' : renderFindingCounts(findings)
        const name = escapeHtml(application.fullName || application.email)
        const person = `<span class="review-person"><b>${name}</b>${result}</span>`
        const className = 'review-line' + (application.id === selectedId ? ' current' : '')
        return actionButton('inspect:' + application.id, person + counts, className)
    }

    function renderFindingCounts(findings: any[]) {
        const pills = Object.entries(FINDING_LABELS).map(([state, label]) =>
            `<span class="ts-pill ${state}">${label} · ${countByState(findings, state)}</span>`)
        return '<span class="review-counts">' + pills.join('') + '</span>'
    }

    function renderBatchPanel(vacancy: any, list: any[]) {
        if (vacancy.closed || !hasRole('recruiter')) return ''
        const eligible = list.filter(application => application.cv)
        const reviewed = !!reviewedJobs[vacancy.id]
        const runLabel = reviewed ? 'Повторить разбор' : 'Сравнить все отклики · ' + list.length
        const runButton = eligible.length ? actionButton('reviewall', runLabel, 'ts-main') : ''
        const title = `<strong>${icon('Sparkles')} AI-отбор по вакансии</strong>`
        const heading = `<div class="ts-row">${title}${runButton}</div>`
        let hint: string
        if (!list.length) {
            hint = 'Здесь появится сравнение, когда поступят отклики.'
        } else if (!eligible.length) {
            hint = 'Нет тестовых профилей для сравнения. Загруженные резюме можно проверить вручную.'
        } else if (reviewed) {
            const analysed = eligible.filter(application => analyses[application.id]).length
            hint = 'Разобрано ' + analysed + ' из ' + list.length + '. ' +
                'Нажми на строку, чтобы посмотреть детали отклика.'
        } else {
            hint = 'Проверим примеры опыта по каждому требованию. ' +
                'Доступно тестовых профилей — ' + eligible.length + ' из ' + list.length + '.'
        }
        const footnote = reviewed
            ? '<small>Для рекомендации «Проходит» нужны примеры опыта по 75% требований или больше.</small>'
            : ''
        let sorter = ''
        if (reviewed && list.length > 1) {
            const orders = optionsHtml(REVIEW_ORDERS, reviewOrder)
            sorter = '<label class="review-sort">Соответствие требованиям' +
                `<select id="review-order">${orders}</select></label>`
        }
        const lines = reviewed || !eligible.length ? orderByMatch(list).map(renderReviewLine).join('') : ''
        const summary = `<div>${heading}<p>${hint}</p>${footnote}</div>`
        return `<section class="ts-card batch">${summary}${sorter}${lines}</section>`
    }

    function renderStatusPill(vacancy: any) {
        const state = vacancyState(vacancy)
        return `<span class="vac-status ${state}">${VACANCY_STATUSES[state]}</span>`
    }

    function renderStatusControl(vacancy: any) {
        if (vacancy.archived || remoteFeed) return renderStatusPill(vacancy)
        const state = vacancyState(vacancy)
        const options = optionsHtml(VACANCY_STATUSES, state)
        return `<label class="vac-switch">Статус<span class="vac-status ${state}">${VACANCY_STATUSES[state]}` +
            icon('ChevronDown') + `<select id="ts-status" aria-label="Статус вакансии">${options}</select>` +
            '</span></label>'
    }

    async function changeStatus(value: string) {
        const vacancy = jobs.find(job => job.id === openJobId)
        if (!hasRole('recruiter') || !vacancy || vacancy.archived || !Object.hasOwn(VACANCY_STATUSES, value)) return
        const closed = value === 'closed'
        if (!!vacancy.closed === closed) return
        if (!localOnly) await request('/private/vacancy-status', {id: vacancy.id, closed})
        const previous = vacancy.closed
        vacancy.closed = closed
        if (localOnly) {
            try {
                saveDemoState()
            } catch (error) {
                vacancy.closed = previous
                throw error
            }
        }
        if (connected) publishToLocalSite()
        notice = closed ? 'Вакансия закрыта. Отклики сохранены.' : 'Вакансия снова доступна на сайте.'
    }

    function matchesVacancyFilters(vacancy: any, query: string) {
        const {staff, status, responses} = vacancyFilters
        if (query && ![vacancy.title, vacancy.city, vacancy.id].join(' ').toLowerCase().includes(query)) return false
        if (staff && String(ownerOf(vacancy.id)?.id) !== staff) return false
        if (status && vacancyState(vacancy) !== status) return false
        const sortsOnly = !responses || responses === 'asc' || responses === 'desc'
        return sortsOnly || (responsesTo(vacancy.id).length > 0) === (responses === 'some')
    }

    function renderVacancyRow(vacancy: any) {
        const responses = responsesTo(vacancy.id).length
        const source = vacancy.manual ? 'Вручную' : 'Sobes.kz'
        const details = [vacancy.city, WORK_FORMAT_LABELS[vacancy.format], source].filter(Boolean).join(' · ')
        return actionButton('job:' + escapeHtml(vacancy.id),
            `<span class="vac-title"><b>${escapeHtml(vacancy.title)}</b><small>${escapeHtml(details)}</small></span>` +
            `<span class="vac-owner">${escapeHtml(ownerOf(vacancy.id)?.email || 'Не назначен')}</span>` +
            renderStatusPill(vacancy) +
            `<span class="vac-number ${responses ? 'filled' : ''}">${responses}</span>` +
            icon('ChevronLeft'),
            'vac-row')
    }

    function renderVacancyRows() {
        const query = vacancyFilters.query.trim().toLowerCase()
        const direction = vacancyFilters.responses === 'asc' ? 1 : -1
        const rows = scopedJobs()
            .filter(vacancy => matchesVacancyFilters(vacancy, query))
            .sort((a, b) => direction * (responsesTo(a.id).length - responsesTo(b.id).length))
            .map(renderVacancyRow)
            .join('')
        const reset = actionButton('clearfilters', 'Сбросить фильтры', 'ts-back')
        return rows || `<div class="vac-empty">Вакансий по этим условиям нет. ${reset}</div>`
    }

    function renderInbox() {
        const vacancy = jobs.find(job => job.id === openJobId)
        if (vacancy) return renderVacancy(vacancy)
        const mine = jobs.filter(job => ownerOf(job.id)?.id === currentUserId).length
        const tabs = [['mine', 'Мои вакансии', mine], ['others', 'Вакансии коллег', jobs.length - mine]]
        const staff = Object.fromEntries(scopedJobs()
            .map(job => ownerOf(job.id))
            .filter(Boolean)
            .map(user => [user.id, user.email]))
        const filter = (key: string, label: string, choices: object) =>
            `<label>${label}<select data-filter="${key}">${optionsHtml(choices, vacancyFilters[key])}</select></label>`
        const scopeTabs = tabs.map(([key, title, count]) =>
            actionButton('scope:' + key, title + ' <span>' + count + '</span>', jobScope === key ? 'on' : ''))
        return '<div class="vac-tools">' +
            '<div class="ts-tabs">' + scopeTabs.join('') + '</div>' +
            '<div class="vac-actions">' +
            actionButton('syncjobs', icon('RotateCcw') + ' Выгрузить из Sobes.kz', 'ts-light') +
            (remoteFeed ? '' : actionButton('addjob', icon('Plus') + ' Добавить вакансию', 'ts-main')) +
            '</div></div>' +
            '<div class="vac-table"><div class="vac-head">' +
            '<label>Вакансия<input type="search" data-filter="query" placeholder="Название или город" ' +
            `value="${escapeHtml(vacancyFilters.query)}"></label>` +
            filter('staff', 'Ответственный', {'': 'Все', ...staff}) +
            filter('status', 'Статус', {'': 'Все', ...VACANCY_STATUSES}) +
            filter('responses', 'Отклики', RESPONSE_FILTERS) +
            '<button aria-label="Сбросить фильтры" title="Сбросить фильтры" type="button" data-action="clearfilters">' +
            icon('X') + '</button>' +
            '</div><div id="vac-results">' + renderVacancyRows() + '</div></div>'
    }

    function onVacancyFilter(event: any) {
        const field = event.target.dataset?.filter
        if (!field || !Object.hasOwn(vacancyFilters, field)) return
        vacancyFilters[field] = event.target.value
        const results = app.querySelector('#vac-results')
        if (results) results.innerHTML = renderVacancyRows()
    }

    function renderResume(application: any) {
        const hasFile = !!application.ext && ['.pdf', '.docx'].includes(application.ext)
        const fileName = application.filename || 'resume-' + application.id + application.ext
        const text = hasFile ? escapeHtml(fileName) : 'Резюме не прикреплено'
        let download = ''
        if (hasFile) {
            download = `<a href="/private/resume?id=${Number(application.id)}" download aria-label="Скачать резюме">` +
                icon('Download') + ' Скачать</a>'
        }
        return `<div class="resume-panel ${hasFile ? 'has-file' : 'no-file'}">${icon(hasFile ? 'FileText' : 'Info')}` +
            `<div><b>Резюме</b><span>${text}</span></div>${download}</div>`
    }

    function renderStageTabs(application: any) {
        const buttons = Object.entries(STAGE_NAMES).map(([stage, label]) => {
            const pressed = stage === application.stage
            return `<button type="button" data-action="stage:${stage}" aria-pressed="${pressed}">${label}</button>`
        })
        return '<div class="ts-stage"><b>Этап отбора</b>' +
            `<div role="group" aria-label="Изменить этап" class="stage-flow">${buttons.join('')}</div></div>`
    }

    function openVacancyDialog(key: string) {
        if (!hasRole('recruiter')) return
        const isNew = key === 'new'
        const draft = {id: '', manual: true, dir: 0, format: 'office', type: 'full'}
        const vacancy = isNew ? draft : jobs.find(job => job.id === key)
        if (!vacancy) return
        const manual = vacancy.manual
        const readonly = manual ? '' : ' readonly'
        const editable = manual || hasRole('editor')
        const input = (field: string, label: string, maxLength: number, required = false) => {
            const attributes = `name="${field}" maxlength="${maxLength}" value="${escapeHtml(vacancy[field])}"`
            return `<label>${label}<input ${attributes}${readonly}${required ? ' required' : ''}></label>`
        }
        const textarea = (field: string, label: string, required = false) => {
            const attributes = `name="${field}" rows="3" maxlength="5000"${readonly}${required ? ' required' : ''}`
            return `<label>${label}<textarea ${attributes}>${escapeHtml(vacancy[field])}</textarea></label>`
        }
        const pair = (left: string, right: string) => '<div class="ts-pair">' + left + right + '</div>'
        const select = (field: string, label: string, choices: object) => {
            // Sobes.kz may send a value the form does not know; show it instead of silently picking the first option.
            const known = manual || choices[vacancy[field]] !== undefined
            const options = optionsHtml(known ? choices : {[vacancy[field]]: 'Не указано', ...choices}, vacancy[field])
            return `<label>${label}<select name="${field}"${manual ? '' : ' disabled'}>${options}</select></label>`
        }
        let source = ''
        if (!manual) {
            source = remoteFeed
                ? '<small>Вакансия и статус обновляются из Sobes.kz. Здесь можно изменить SEO.</small>'
                : '<small>Описание обновляется из Sobes.kz. Статус на сайте можно изменить в карточке вакансии.</small>'
        }
        const statuses = optionsHtml(VACANCY_STATUSES, vacancyState(vacancy))
        const status = `<label>Статус<select name="status" ${manual ? '' : 'disabled'}>${statuses}</select></label>`
        const fields = source +
            input('title', 'Название вакансии', 180, true) +
            pair(input('city', 'Город', 100, true), select('dir', 'Направление', DIRECTIONS)) +
            pair(
                select('type', 'Занятость', EMPLOYMENT_LABELS),
                select('format', 'Формат работы', WORK_FORMAT_LABELS),
            ) +
            pair(input('exp', 'Опыт работы', 100), status) +
            textarea('body', 'Задачи', true) +
            input('skills', 'Навыки через запятую', 600) +
            textarea('conditions', 'Условия') +
            '<details class="seo-story" open><summary>SEO вакансии</summary>' +
            renderSeoEditor('job', vacancy, manual ? vacancy.meta : jobSeo[key], !editable) + '</details>'
        let heading = 'Вакансия'
        if (isNew) heading = 'Новая вакансия'
        else if (editable) heading = 'Редактирование вакансии'
        const buttons = editable
            ? `<button type="submit" class="ts-main">${isNew ? 'Создать вакансию' : 'Сохранить'}</button>`
            : actionButton('close', 'Закрыть', 'ts-light')
        openDialog(manual ? 'vacancy' : 'jobseo', key, heading, fields, buttons)
    }

    async function saveVacancy(key: string, params: FormData) {
        const existing = jobs.find(job => job.id === key)
        if (!hasRole('recruiter') || (key !== 'new' && !existing?.manual)) {
            throw new Error('Эта вакансия обновляется из Sobes.kz.')
        }
        const field = (name: string) => formText(params, name)
        const body = {
            id: existing?.id || '',
            staff: existing?.staff || currentUserId,
            title: field('title'),
            city: field('city'),
            dir: Number(field('dir')),
            type: field('type'),
            format: field('format'),
            exp: field('exp'),
            body: field('body'),
            conditions: field('conditions'),
            skills: field('skills'),
            closed: field('status') === 'closed',
            meta: seoValuesFrom(params),
        }
        if (!body.title || !body.city || !body.body) throw new Error('Укажи название, город и задачи.')
        let saved: any
        if (localOnly) {
            saved = {
                ...body,
                id: existing?.id || String(Date.now()),
                date: existing?.date || new Date().toISOString(),
                url: '',
                manual: true,
            }
        } else {
            saved = await request('/private/vacancies', body)
        }
        const previous = jobs
        jobs = [saved, ...jobs.filter(job => job.id !== saved.id)]
        if (localOnly) {
            try {
                saveDemoState()
            } catch (error) {
                jobs = previous
                throw error
            }
        }
        vacancyFilters = blankVacancyFilters()
        jobScope = ownerOf(saved.id)?.id === currentUserId ? 'mine' : 'others'
        if (connected) publishToLocalSite()
        notice = existing ? 'Вакансия обновлена' : 'Вакансия создана'
    }

    function mergeVacancies(feed: any[], manual: any[]) {
        const manualIds = new Set(manual.map(job => job.id))
        const merged = [...manual, ...feed.filter(job => !job.manual && !manualIds.has(job.id))]
        // Vacancies that left the feed stay reachable while they still have applications.
        for (const application of applications) {
            if (merged.some(job => job.id === application.job)) continue
            merged.push({id: application.job, title: application.title, city: 'Архив', closed: true, archived: true})
        }
        return merged
    }

    async function syncJobs() {
        if (!hasRole('recruiter')) return
        busy = true
        notice = 'Загружаем вакансии из Sobes.kz…'
        render()
        try {
            const feed = localOnly ? {jobs: demo.jobs, last: new Date()} : await request('/private/sync', {mode: 'ok'})
            if (feed.error || !Array.isArray(feed.jobs)) {
                throw new Error('Выгрузка недоступна. Сохранена предыдущая версия.')
            }
            const manual = localOnly
                ? jobs.filter(job => job.manual || job.closed && !job.archived)
                : await request('/private/vacancies')
            remoteFeed = !!feed.remote
            jobs = mergeVacancies(feed.jobs, manual)
            vacancyFilters = blankVacancyFilters()
            notice = 'Sobes.kz · ' + jobs.filter(isFeedVacancy).length + ' вакансий · ' + formatDateTime(feed.last)
            if (connected) publishToLocalSite()
        } catch {
            notice = 'Не удалось обновить вакансии. Сохранена предыдущая выгрузка.'
        }
        busy = false
        render()
    }

    function renderVacancy(vacancy: any) {
        const list = responsesTo(openJobId)
        const visible = visibleCandidates(list)
        if (!visible.some(application => application.id === selectedId)) selectedId = visible[0]?.id || 0
        const owner = ownerOf(openJobId)
        let ownerPicker = escapeHtml(owner?.email)
        if (hasRole('super-admin')) {
            ownerPicker = '<select id="ts-owner" aria-label="Ответственный за вакансию">' +
                userOptions(users.filter(isRecruiter), owner?.id) + '</select>'
        }
        const editLabel = vacancy.manual || hasRole('editor') ? ' Редактировать' : ' Открыть вакансию'
        const editButton = vacancy.archived
            ? ''
            : actionButton('editjob:' + escapeHtml(vacancy.id), icon('Pencil') + editLabel, 'ts-light edit-job')
        const toolbar = '<div class="vac-tools">' +
            actionButton('back', icon('ChevronLeft') + ' К списку вакансий', 'ts-back') + editButton + '</div>'
        const summary = '<div class="ts-card vac-summary">' +
            `<div><h2>${escapeHtml(vacancy.title)}</h2>` +
            `<small>${escapeHtml(vacancy.city)} · Отклики · ${list.length}</small></div>` +
            renderStatusControl(vacancy) + '<label>Ответственный' + ownerPicker + '</label></div>'
        // The batch panel highlights the current candidate, so it must be rendered before the grid moves the selection.
        const batch = renderBatchPanel(vacancy, list)
        let candidates = '<div class="ts-card">Здесь пока нет откликов.</div>'
        if (list.length) {
            candidates = renderCandidateToolbar() +
                '<div id="candidate-results">' + renderCandidateGrid(vacancy, visible) + '</div>'
        }
        return toolbar + summary + batch + candidates
    }

    function renderCandidateCard(application: any) {
        const content = '<div class="ts-row">' +
            `<span class="ts-avatar">${initials(application.email)}</span>` +
            `<small>${formatDateTime(application.at)}</small></div>` +
            `<b>${escapeHtml(application.email)}</b><small>${escapeHtml(application.title)}</small>` +
            `<span class="ts-pill ${application.stage}">${STAGE_NAMES[application.stage]}</span>`
        return actionButton('select:' + application.id, content, application.id === selectedId ? 'selected' : '')
    }

    function renderCandidateDetail(vacancy: any, application: any) {
        const contacts = application.fullName
            ? `<div>${icon('Mail')} ${escapeHtml(application.email)}</div><p>${escapeHtml(application.phone)}</p>`
            : ''
        const letter = application.motivation
            ? `<div class="letter-body"><h3>Мотивационное письмо</h3><p>${escapeHtml(application.motivation)}</p></div>`
            : ''
        const experience = application.cv ? `<h3>Опыт · тестовый профиль</h3><p>${escapeHtml(application.cv)}</p>` : ''
        return '<div class="ts-card ts-detail">' +
            `<small>Отклик № ${application.id} · ${formatDateTime(application.at)}</small>` +
            `<h2>${escapeHtml(application.fullName || application.email)}</h2>` +
            contacts + renderStageTabs(application) + renderResume(application) + letter + experience +
            (vacancy.closed ? '' : renderAnalysis(application)) +
            '</div>'
    }

    function renderCandidateGrid(vacancy: any, list: any[]) {
        const current = list.find(application => application.id === selectedId) || list[0]
        selectedId = current?.id || 0
        if (!current) {
            return '<div class="ts-card vac-empty" role="status">Нет откликов по этим условиям. ' +
                actionButton('resetCandidates', 'Сбросить фильтры') + '</div>'
        }
        return '<div class="ts-grid"><div class="ts-list">' + list.map(renderCandidateCard).join('') + '</div>' +
            renderCandidateDetail(vacancy, current) + '</div>'
    }

    function renderRoleCheckboxes(selected: string[], disabled = false) {
        return Object.entries(ROLE_NAMES).map(([role, name]) => {
            const state = (selected.includes(role) ? 'checked ' : '') + (disabled ? 'disabled' : '')
            return `<label class="ts-check"><input name="role" type="checkbox" value="${role}" ${state}>${name}</label>`
        }).join('')
    }

    function renderUser(user: any) {
        const isSelf = currentUserId === user.id
        const controls = isSelf
            ? '<small>Это вы</small>'
            : '<button type="submit" class="ts-light">Сохранить</button>' +
            `<button type="button" data-action="delete:${user.id}" class="ts-trash" title="Удалить" ` +
            `aria-label="Удалить ${escapeHtml(user.email)}">${icon('Trash2')}</button>`
        return `<form data-user="${user.id}" class="ts-user"><b>${escapeHtml(user.email)}</b>` +
            renderRoleCheckboxes(user.roles, isSelf) + controls + '</form>'
    }

    function renderPeople() {
        return sectionHeader('Роли и доступ', 'newuser', 'Добавить пользователя') +
            '<div class="ts-card ts-people">' + users.map(renderUser).join('') + '</div>'
    }

    function authorIdOf(post: any) {
        return String(post.authorId ?? post.author?.id ?? post.author)
    }

    function postsBy(author: any) {
        return posts.filter(post => authorIdOf(post) === String(author.id))
    }

    function renderAuthorAvatar(author: any) {
        const photo = mediaUrl(author?.photo)
        return photo
            ? `<img class="writer-avatar" alt="" src="${escapeHtml(photo)}">`
            : `<span class="writer-avatar">${icon('UserRound')}</span>`
    }

    function renderAuthorRow(author: any) {
        const name = escapeHtml(author.name)
        const id = escapeHtml(author.id)
        return '<div class="writer-row">' + renderAuthorAvatar(author) +
            `<div><b>${name}</b><small>${escapeHtml(author.position)}</small></div>` +
            `<small>Статей и черновиков · ${postsBy(author).length}</small>` +
            '<div class="writer-actions">' +
            `<button type="button" aria-label="Редактировать автора ${name}" data-action="author:${id}">` +
            icon('Pencil') + '</button>' +
            `<button type="button" aria-label="Удалить автора ${name}" data-action="removeAuthor:${id}">` +
            icon('Trash2') + '</button>' +
            '</div></div>'
    }

    function renderAuthors() {
        const rows = authors.map(renderAuthorRow).join('') || '<p>Добавь первого автора, чтобы публиковать статьи.</p>'
        return sectionHeader('Авторы блога', 'author:new', 'Добавить автора') +
            '<div class="ts-card writer-list">' + rows + '</div>'
    }

    function openAuthorDialog(key: string, removing: boolean) {
        const author = authors.find(row => String(row.id) === key)
        if (!author && key !== 'new') return
        if (removing) return openAuthorRemovalDialog(key, author)
        const clearPhoto = mediaUrl(author?.photo)
            ? '<label class="writer-clear"><input type="checkbox" name="clearPhoto"> Убрать фотографию</label>'
            : ''
        const fields = '<div class="writer-upload">' + renderAuthorAvatar(author) +
            '<label>Фотография<input type="file" name="photo" accept="image/jpeg,image/webp,image/png">' +
            '<small>JPG, PNG или WebP до 2 МБ</small></label>' +
            '</div>' + clearPhoto +
            '<label>Имя и фамилия' +
            `<input required name="name" maxlength="120" value="${escapeHtml(author?.name)}"></label>` +
            '<label>Должность' +
            `<input required name="position" maxlength="160" value="${escapeHtml(author?.position)}"></label>` +
            '<label>Об авторе' +
            `<textarea rows="3" name="bio" maxlength="1600">${escapeHtml(author?.bio)}</textarea></label>`
        const buttons = actionButton('close', 'Отмена', 'ts-light') +
            `<button type="submit" class="ts-main">${author ? 'Сохранить' : 'Добавить'}</button>`
        openDialog('author', key, author ? 'Редактировать автора' : 'Новый автор', fields, buttons)
    }

    function openAuthorRemovalDialog(key: string, author: any) {
        const linkedPosts = postsBy(author).length
        const text = linkedPosts
            ? ' · статей и черновиков — ' + linkedPosts + '. Сначала выбери другого автора в этих материалах.'
            : ' будет удалён из списка авторов.'
        const buttons = linkedPosts
            ? actionButton('close', 'Понятно', 'ts-light')
            : actionButton('close', 'Отмена', 'ts-light') + '<button class="ts-danger" type="submit">Удалить</button>'
        openDialog('removeAuthor', key, linkedPosts ? 'Автор связан со статьями' : 'Удалить автора?',
            '<p>' + escapeHtml(author.name) + text + '</p>', buttons)
    }

    async function uploadImage(file: File, title: string) {
        if (!isAcceptedImage(file)) throw new Error('Выбери изображение JPG, PNG или WebP до 2 МБ.')
        if (demo) {
            return new Promise<string>((resolve, reject) => {
                const reader = new FileReader()
                reader.onload = () => resolve(String(reader.result))
                reader.onerror = () => reject(new Error('Ошибка чтения файла.'))
                reader.readAsDataURL(file)
            })
        }
        const form = new FormData()
        form.set('file', file)
        form.set('_payload', JSON.stringify({alt: title}))
        return (await request('/api/media', form)).doc.id
    }

    async function saveAuthor(key: string, params: FormData, removing: boolean) {
        if (!hasRole('editor')) throw new Error('Нет доступа.')
        const existing = authors.find(author => String(author.id) === key)
        if (!existing && (removing || key !== 'new')) throw new Error('Автор не найден.')
        const previous = {authors, posts}
        if (removing) {
            if (postsBy(existing).length) throw new Error('Сначала переназначь статьи и черновики.')
            if (!demo) await request('/api/authors/' + key, undefined, 'DELETE')
            authors = authors.filter(author => author !== existing)
        } else {
            const data: any = {
                name: formText(params, 'name'),
                position: formText(params, 'position'),
                bio: formText(params, 'bio'),
            }
            if (!data.name || !data.position) throw new Error('Укажи имя и должность.')
            const photo = params.get('photo') as File
            if (photo?.size) data.photo = await uploadImage(photo, data.name)
            else if (params.get('clearPhoto')) data.photo = null
            if (!demo) {
                await upsert('authors', existing ? key : '', data)
                authors = await fetchAll(AUTHORS_QUERY)
            } else {
                const entry = {...existing, ...data, id: existing?.id || 'author-' + Date.now().toString(36)}
                authors = existing ? authors.map(author => author === existing ? entry : author) : [entry, ...authors]
                posts = posts.map(post => authorIdOf(post) === entry.id ? {...post, author: data.name} : post)
            }
        }
        if (demo) {
            try {
                saveDemoState()
            } catch (error) {
                authors = previous.authors
                posts = previous.posts
                throw error
            }
            publishToLocalSite()
        }
        if (removing) notice = 'Автор удалён'
        else notice = existing ? 'Изменения сохранены' : 'Автор добавлен'
    }

    function postStatus(post: any) {
        if (post.hiddenFromSite) return {style: 'clarify', label: 'Скрыто с сайта'}
        if (post._status === 'published') return {style: 'example', label: 'Опубликовано'}
        return {style: '', label: 'Черновик'}
    }

    function renderPostRow(post: any) {
        const cover = mediaUrl(post.cover)
        const preview = cover
            ? `<img src="${escapeHtml(cover)}" alt="">`
            : `<span class="ts-page">${icon('BookOpen')}</span>`
        const author = typeof post.author === 'object' ? post.author?.name : post.author
        const status = postStatus(post)
        const details = [escapeHtml(post.category), escapeHtml(author), formatDateTime(post.date || post.updatedAt)]
            .join(' · ')
        return actionButton('post:' + escapeHtml(post.id),
            preview +
            `<span><b>${escapeHtml(post.title || 'Без заголовка')}</b><small>${details}</small></span>` +
            `<small class="ts-pill ${status.style}">${status.label}</small>` +
            icon('Pencil'),
            'ts-story')
    }

    function renderContent() {
        const cmsLinks = demo
            ? ''
            : '<div class="ts-card">' +
            adminLink('/admin/globals/home', 'Главная страница и SEO') +
            adminLink('/admin/collections/posts', 'Все статьи в Payload') +
            adminLink('/admin/collections/media', 'Фотографии и документы') +
            '</div>'
        const rows = posts.map(renderPostRow).join('') || 'Здесь будут статьи.'
        return sectionHeader('Статьи блога', 'post:new', 'Добавить статью') +
            '<div class="ts-card ts-stories">' + rows + '</div>' + cmsLinks
    }

    let pressStartedOnBackdrop = false

    function isBackdropEvent(event: MouseEvent) {
        if (event.target !== dialog) return false
        const box = dialog.getBoundingClientRect()
        return event.clientX < box.left || event.clientX >= box.right ||
            event.clientY < box.top || event.clientY >= box.bottom
    }

    function openDialog(kind: string, key: string, heading: string, fields: string, buttons: string) {
        dialog.className = 'ts-dialog'
        dialog.innerHTML = '<div class="ts-row">' +
            `<h2>${heading}</h2>` +
            `<button class="ts-close" type="button" data-action="close" aria-label="Закрыть">${icon('X')}</button>` +
            `</div><form data-kind="${kind}" data-id="${escapeHtml(key)}">${fields}` +
            `<div class="ts-error" role="alert"></div><div class="ts-actions">${buttons}</div></form>`
        if (!dialog.open) dialog.showModal()
        dialog.scrollTop = 0
    }

    function openNewUserDialog() {
        const email = '<label>Рабочая почта<input name="email" type="email" placeholder="name@space.test" ' +
            'maxlength="180" required autocomplete="off"></label>'
        const password = demo
            ? ''
            : '<label>Временный пароль' +
            '<input name="password" type="password" minlength="12" required autocomplete="new-password"></label>'
        openDialog('newuser', '', 'Новый пользователь',
            email + password + '<fieldset><legend>Роли</legend>' + renderRoleCheckboxes(['recruiter']) + '</fieldset>',
            actionButton('close', 'Отмена', 'ts-light') + '<button type="submit" class="ts-main">Добавить</button>')
    }

    function openUserRemovalDialog(id: string) {
        const user = users.find(row => row.id === Number(id))
        if (!user || user.id === currentUserId) return
        openDialog('delete', id, 'Удалить пользователя?',
            `<p>Пользователь <b>${escapeHtml(user.email)}</b> потеряет доступ. ` +
            'Его вакансии перейдут к администратору.</p>',
            actionButton('close', 'Отмена', 'ts-light') + '<button type="submit" class="ts-danger">Удалить</button>')
    }

    function renderSeoEditor(kind: string, entry: any, values: any, locked = false) {
        const fields = seoFields(values)
        const path = kind === 'job' ? '/vacancies/' + (entry.id || '…') : '/blog/' + (entry.slug || '…')
        const readonly = locked ? ' readonly' : ''
        const panel = (suffix: string, index: number) => {
            const meta = searchMeta(kind, entry, fields, suffix.toUpperCase())
            const title = escapeHtml(meta.title)
            const description = escapeHtml(meta.description)
            return `<div class="seo-panel" data-lang="${suffix}" ${index ? 'hidden' : ''}>` +
                '<label>SEO-заголовок' +
                `<input name="seoTitle${suffix}" value="${escapeHtml(fields['seoTitle' + suffix])}" ` +
                `placeholder="${title}"${readonly}></label>` +
                `<label>Метаописание<textarea rows="3" name="seo${suffix}" placeholder="${description}"${readonly}>` +
                `${escapeHtml(fields['seo' + suffix])}</textarea></label>` +
                `<div class="seo-snippet"><small>job.tele2.kz${escapeHtml(path)}</small>` +
                `<strong>${title}</strong><p>${description}</p></div>` +
                '<div class="seo-foot"><small>Символов в заголовке и описании ' +
                `<b>${meta.title.length} / ${meta.description.length}</b></small>` +
                (locked ? '' : actionButton('resetseo', 'Сбросить поля', 'ts-back')) + '</div></div>'
        }
        const languages = ['RU', 'KK', 'EN'].map((language, index) =>
            actionButton('langseo:' + language, language, index ? '' : 'on'))
        const panels = ['', 'Kk', 'En'].map(panel)
        const hint = locked
            ? 'Редактировать могут Editor и Super Admin.'
            : 'Пустые поля заполняются автоматически. Для KK и EN по умолчанию используется версия RU.'
        return `<section class="ts-seo" data-job="${kind === 'job' ? escapeHtml(entry.id) : ''}">` +
            '<div class="seo-lang">' + languages.join('') + '</div>' +
            '<small>' + hint + '</small>' + panels.join('') + '</section>'
    }

    function refreshSeoPreview() {
        const editor = dialog.querySelector<HTMLElement>('.ts-seo')
        if (!editor) return
        const values = Object.fromEntries(new FormData(dialog.querySelector('form')!))
        const vacancy = dialog.querySelector('form')?.dataset.kind === 'vacancy'
            ? values
            : jobs.find(job => job.id === editor.dataset.job)
        for (const panel of editor.querySelectorAll<HTMLElement>('.seo-panel')) {
            const language = panel.dataset.lang || ''
            const metaFor = (custom: any) =>
                searchMeta(vacancy ? 'job' : 'post', vacancy || values, custom, language.toUpperCase())
            const fallback = metaFor({...values, ['seoTitle' + language]: '', ['seo' + language]: ''})
            const meta = metaFor(values)
            panel.querySelector('input')!.placeholder = fallback.title
            panel.querySelector('textarea')!.placeholder = fallback.description
            panel.querySelector('strong')!.textContent = meta.title
            panel.querySelector('p')!.textContent = meta.description
            panel.querySelector('b')!.textContent = meta.title.length + ' / ' + meta.description.length
        }
    }

    function showSeoLanguage(language: string) {
        for (const button of dialog.querySelectorAll<HTMLElement>('.seo-lang button')) {
            button.classList.toggle('on', button.textContent === language)
        }
        for (const panel of dialog.querySelectorAll<HTMLElement>('.seo-panel')) {
            panel.hidden = (panel.dataset.lang || 'RU').toUpperCase() !== language
        }
    }

    function resetSeoFields() {
        const visibleFields = '.seo-panel:not([hidden]) input,.seo-panel:not([hidden]) textarea'
        for (const field of dialog.querySelectorAll<HTMLInputElement>(visibleFields)) field.value = ''
        refreshSeoPreview()
    }

    function openJobSeoDialog(key: string) {
        const vacancy = jobs.find(job => job.id === key && isFeedVacancy(job))
        if (!vacancy || (!hasRole('editor') && !hasRole('recruiter'))) return
        const editable = hasRole('editor')
        const fields = `<b>${escapeHtml(vacancy.title)} · ${escapeHtml(vacancy.city)}</b>` +
            renderSeoEditor('job', vacancy, jobSeo[key], !editable)
        const buttons = editable
            ? '<button class="ts-main" type="submit">Сохранить</button>'
            : actionButton('close', 'Закрыть', 'ts-light')
        openDialog('jobseo', key, 'SEO вакансии', fields, buttons)
    }

    function seoValuesFrom(params: FormData) {
        return seoFields(Object.fromEntries(Object.keys(seoFields()).map(key => [key, params.get(key)])))
    }

    async function saveJobSeo(id: string, params: FormData) {
        if (!hasRole('editor') || !jobs.some(job => job.id === id && isFeedVacancy(job))) {
            throw new Error('Нет доступа к SEO этой вакансии.')
        }
        const fields = seoValuesFrom(params)
        const previous = jobSeo[id]
        if (!demo) {
            jobSeo[id] = (await upsert('job-seo', previous?.id, {job: id, ...fields})).doc
        } else {
            jobSeo[id] = fields
            try {
                saveDemoState()
            } catch (error) {
                if (previous) jobSeo[id] = previous
                else delete jobSeo[id]
                throw error
            }
            publishToLocalSite()
        }
        notice = 'SEO вакансии сохранено'
    }

    function renderEditorJobs() {
        const rows = jobs
            .filter(job => !job.closed && !job.manual)
            .map(job => {
                const label = `<span>${escapeHtml(job.title)} · ${escapeHtml(job.city)}</span>` + icon('Pencil')
                return actionButton('jobseo:' + escapeHtml(job.id), label, 'ts-route')
            })
        return '<div class="ts-card seo-list">' + (rows.join('') || 'Нет активных вакансий из Sobes.kz.') + '</div>'
    }

    let previewUrl = ''
    let editorScrollTop = 0

    function releasePreviewUrl() {
        if (previewUrl) URL.revokeObjectURL(previewUrl)
        previewUrl = ''
    }

    function articleForm() {
        return dialog.querySelector<HTMLFormElement>('form[data-kind=article]')
    }

    function renderPreviewAuthor(author: any) {
        const photo = mediaUrl(author.photo)
        return '<div class="preview-bio">' + (photo ? `<img src="${escapeHtml(photo)}" alt="">` : '') +
            `<div><b>${escapeHtml(author.name)}</b><small>${escapeHtml(author.position)}</small></div></div>` +
            `<p>${escapeHtml(author.bio)}</p>`
    }

    function previewArticle() {
        const form = articleForm()
        if (!form) return
        const params = new FormData(form)
        const field = (name: string) => formText(params, name)
        const post = posts.find(row => String(row.id) === form.dataset.id) || {}
        const author = authors.find(row => String(row.id) === field('author'))
        const file = params.get('cover') as File
        let photo = mediaUrl(post.cover)
        if (file?.size) {
            if (!isAcceptedImage(file)) {
                form.querySelector('.ts-error')!.textContent = 'Выбери JPG, PNG или WebP до 2 МБ.'
                return
            }
            previewUrl = URL.createObjectURL(file)
            photo = previewUrl
        }
        const body = field('body')
        const meta = [
            field('category'),
            author?.name,
            new Date(post.date || Date.now()).toLocaleDateString('ru-RU'),
            readingMinutes(body) + ' мин',
        ]
        const tags = field('tags').split(',').map(tag => tag.trim()).filter(Boolean)
            .map(tag => `<span class="tag soft">${escapeHtml(tag)}</span>`)
        const view = document.createElement('section')
        view.className = 'story-preview'
        view.innerHTML = '<div class="preview-bar">' +
            actionButton('editPost', icon('ChevronLeft') + ' К редактированию', 'ts-light') +
            '<b>Предпросмотр</b></div>' +
            `<h1>${escapeHtml(field('title') || 'Без заголовка')}</h1>` +
            '<div class="meta">' + meta.filter(Boolean).map(escapeHtml).join(' · ') + '</div>' +
            `<p><b>${escapeHtml(field('intro'))}</b></p>` +
            (photo ? `<img class="storyPhoto" src="${escapeHtml(photo)}" alt="">` : '') +
            '<article>' + storyText(body, escapeHtml) + '</article>' +
            '<div class="line">' + tags.join('') + '</div>' +
            (author ? renderPreviewAuthor(author) : '')
        editorScrollTop = dialog.scrollTop
        dialog.classList.add('previewing')
        dialog.append(view)
        dialog.scrollTop = 0
        view.querySelector('button')?.focus({preventScroll: true})
    }

    function closeArticlePreview() {
        releasePreviewUrl()
        dialog.querySelector('.story-preview')?.remove()
        dialog.classList.remove('previewing')
        dialog.scrollTop = editorScrollTop
        dialog.querySelector<HTMLButtonElement>('.story-preview-btn')?.focus({preventScroll: true})
    }

    function showVisibilityNotice(form: HTMLFormElement, text: string) {
        let status = form.querySelector<HTMLElement>('.visibility-msg')
        if (!status) {
            status = document.createElement('div')
            status.className = 'visibility-msg'
            status.setAttribute('role', 'status')
            form.querySelector('.ts-actions')!.prepend(status)
        }
        status.textContent = text
    }

    async function togglePostVisibility() {
        const form = articleForm()
        const post = posts.find(row => String(row.id) === form?.dataset.id)
        if (!form || !post || post._status !== 'published' || busy) return
        const button = form.querySelector<HTMLButtonElement>('.story-visibility')!
        const wasHidden = post.hiddenFromSite
        const hiddenFromSite = !wasHidden
        busy = true
        button.disabled = true
        try {
            if (!demo) await request('/api/posts/' + post.id, {hiddenFromSite, _status: 'published'}, 'PATCH')
            post.hiddenFromSite = hiddenFromSite
            if (demo) {
                saveDemoState()
                publishToLocalSite()
            }
            button.textContent = visibilityLabel(hiddenFromSite)
            notice = hiddenFromSite ? 'Статья скрыта с сайта' : 'Статья снова видна на сайте'
            showVisibilityNotice(form, notice)
            form.querySelector('.ts-error')!.textContent = ''
        } catch (error: any) {
            post.hiddenFromSite = wasHidden
            form.querySelector('.ts-error')!.textContent = error.message
        } finally {
            busy = false
            button.disabled = false
            render()
        }
    }

    function openArticleDialog(key: string) {
        if (!authors.length) {
            notice = 'Сначала добавь автора в разделе «Авторы».'
            render()
            return
        }
        const post = posts.find(row => String(row.id) === key) || {}
        const published = post._status === 'published'
        const fallbackAuthor = authors.find(author => author.name === 'Редакция Tele2 Space')?.id
        const authorId = String(post.authorId || post.author?.id || post.author || fallbackAuthor || '')
        const authorOptions = authors
            .map(author => optionTag(author.id, author.name, String(author.id) === authorId))
            .join('')
        const category = escapeHtml(post.category || 'Карьерные истории')
        const fields = '<label>Заголовок' +
            `<input name="title" required maxlength="180" value="${escapeHtml(post.title)}"></label>` +
            '<div class="ts-pair">' +
            `<label>Автор<select required name="author">${authorOptions}</select></label>` +
            `<label>Категория<input required name="category" value="${category}" maxlength="80"></label>` +
            '</div>' +
            '<label>Анонс' +
            `<textarea name="intro" required rows="2" maxlength="700">${escapeHtml(post.intro)}</textarea></label>` +
            '<label>Текст статьи' +
            '<textarea name="body" required rows="6" maxlength="60000" placeholder="Начни подзаголовок с ## ">' +
            escapeHtml(post.body) + '</textarea></label>' +
            `<label>Теги через запятую<input name="tags" maxlength="250" value="${escapeHtml(post.tags)}"></label>` +
            `<label>${mediaUrl(post.cover) ? 'Заменить обложку' : 'Обложка'} · JPG, PNG или WebP до 2 МБ` +
            '<input name="cover" type="file" accept="image/png,image/jpeg,image/webp"></label>' +
            '<details class="seo-story"><summary>SEO статьи</summary>' +
            renderSeoEditor('post', post, post) + '</details>'
        const secondary = published
            ? actionButton('togglePost', visibilityLabel(post.hiddenFromSite), 'ts-light story-visibility')
            : '<button class="ts-light" type="submit" value="draft" formnovalidate>Сохранить черновик</button>'
        const submitLabel = published ? 'Сохранить изменения' : 'Опубликовать'
        const buttons = actionButton('previewPost', icon('Eye') + ' Предпросмотр', 'ts-light story-preview-btn') +
            secondary + `<button class="ts-main" type="submit" value="published">${submitLabel}</button>`
        openDialog('article', key, key === 'new' ? 'Новая статья' : 'Редактировать статью', fields, buttons)
    }

    function isSectionAllowed(key: string) {
        if (key === 'inbox') return hasRole('recruiter') || hasRole('editor')
        return hasRole(key === 'content' || key === 'authors' ? 'editor' : 'super-admin')
    }

    function renderSection() {
        if (busy) {
            const progress = notice ? 'Сопоставляем навыки с требованиями вакансии…' : 'Загружаем…'
            return '<div class="ts-card">' + progress + '</div>'
        }
        if (section === 'inbox') return hasRole('recruiter') ? renderInbox() : renderEditorJobs()
        if (section === 'users') return renderPeople()
        if (section === 'authors') return renderAuthors()
        return renderContent()
    }

    function render() {
        const sections = Object.keys(SECTIONS).filter(isSectionAllowed)
        if (!sections.includes(section)) section = sections[0]
        const navigation = sections.map(key =>
            actionButton('nav:' + key, icon(SECTIONS[key].icon) + SECTIONS[key].title, section === key ? 'on' : ''))
        const logout = demo ? '' : `<div class="ts-foot"><a href="/admin/logout">${icon('LogOut')} Выйти</a></div>`
        app.innerHTML = '<div class="ts"><div class="ts-side">' +
            `<div class="ts-brand"><div class="ts-logo">${WORDMARK}</div>${theme.button()}</div>` +
            '<div class="ts-nav">' + navigation.join('') + '</div>' + logout +
            '</div><div class="ts-body">' +
            `<div class="ts-row ts-top"><h1>${SECTIONS[section].title}</h1>${renderProfile()}</div>` +
            `<div role="status" class="ts-msg">${escapeHtml(notice)}</div>` +
            renderSection() +
            '</div></div>'
    }

    async function loadPreviewInbox() {
        if (hasRole('recruiter')) {
            busy = true
            render()
            try {
                const [feed, manual, entries] = await Promise.all([
                    request('/open/catalog'),
                    request('/private/vacancies'),
                    request('/private/applications'),
                ])
                applications = [...entries, ...applications.filter(application => !application.live)]
                remoteFeed = !!feed.remote
                jobs = mergeVacancies(feed.jobs, manual)
            } catch {
                notice = 'Не удалось получить обновления.'
            }
            busy = false
        } else {
            try {
                jobs = (await request('/open/catalog')).jobs
            } catch {
                jobs = []
                notice = 'Не удалось загрузить вакансии.'
            }
        }
    }

    async function loadFromPayload() {
        busy = true
        render()
        try {
            const me = (await request('/api/users/me')).user
            currentUserId = me.id
            currentEmail = me.email
            roles = me.roles
            if (section === 'inbox') {
                const seoEntries = await fetchAll('job-seo?depth=0')
                jobSeo = Object.fromEntries(seoEntries.map(entry => [entry.job, entry]))
                if (hasRole('recruiter')) {
                    const [feed, entries, directory, assignments, manual] = await Promise.all([
                        request('/open/catalog'),
                        request('/private/applications'),
                        request('/desk/directory'),
                        fetchAll('owners?depth=0'),
                        request('/private/vacancies'),
                    ])
                    applications = entries
                    users = directory.staff
                    defaultOwnerId = directory.defaultOwner
                    owners = assignments
                    remoteFeed = !!feed.remote
                    jobs = mergeVacancies(feed.jobs, manual)
                } else if (hasRole('editor')) {
                    jobs = (await request('/open/catalog')).jobs
                }
            }
            if (section === 'users') users = await fetchAll('users?depth=0&sort=id')
            if (section === 'content' || section === 'authors') {
                posts = await fetchAll(POSTS_QUERY)
                authors = await fetchAll(AUTHORS_QUERY)
            }
        } catch (error: any) {
            notice = error.message
            applications = []
            users = []
            jobs = []
            posts = []
        }
        busy = false
    }

    async function load() {
        notice = ''
        if (connected && section === 'inbox') await loadPreviewInbox()
        if (!demo) await loadFromPayload()
        render()
    }

    function switchDemoUser(userId: number) {
        currentUserId = userId
        roles = users.find(user => user.id === currentUserId).roles
        section = hasRole('recruiter') ? 'inbox' : 'content'
        openJobId = ''
        jobScope = 'mine'
        vacancyFilters = blankVacancyFilters()
        selectedId = 0
        analyses = {}
        reviewedJobs = {}
    }

    function inspectApplication(id: number) {
        candidateFilters.query = ''
        candidateFilters.stage = ''
        selectedId = id
        render()
        app.querySelector?.('.ts-detail')?.scrollIntoView({block: 'start', behavior: 'smooth'})
    }

    function selectedApplication() {
        return applications.find(application => application.id === selectedId)
    }

    function assignOwner(staffId: number, assignment: any) {
        owners = owners.filter(owner => owner.job !== openJobId).concat(assignment)
        jobScope = staffId === currentUserId ? 'mine' : 'others'
        saveDemoState()
        notice = 'Ответственный изменён'
    }

    function canMoveToStage(application: any, stage: string) {
        return hasRole('recruiter') && application && application.job === openJobId &&
            Object.hasOwn(STAGE_NAMES, stage) && application.stage !== stage
    }

    function moveToStage(application: any, stage: string) {
        const previous = application.stage
        application.stage = stage
        if (demo && !application.live) {
            try {
                saveDemoState()
            } catch (error) {
                application.stage = previous
                throw error
            }
        }
        notice = 'Этап изменён'
    }

    // Demo changes are applied without awaiting anything, so the panel re-renders in the same tick as the click.
    async function runChange(name: string, key: string) {
        busy = true
        try {
            if (name === 'status') {
                await changeStatus(key)
            } else if (name === 'owner' && hasRole('super-admin')) {
                const staffId = Number(key)
                if (!users.some(user => user.id === staffId && isRecruiter(user))) {
                    throw new Error('Выбери действующего рекрутера.')
                }
                const existing = owners.find(owner => owner.job === openJobId)
                const assignment = demo
                    ? {job: openJobId, staff: staffId}
                    : (await upsert('owners', existing?.id, {job: openJobId, staff: staffId})).doc
                assignOwner(staffId, assignment)
            } else if (name === 'review') {
                const application = selectedApplication()
                if (application?.cv) await analyse(application)
            } else if (name === 'stage') {
                const application = selectedApplication()
                if (canMoveToStage(application, key)) {
                    if (!demo || application.live) await request('/private/stage', {id: application.id, stage: key})
                    moveToStage(application, key)
                }
            }
        } catch (error: any) {
            notice = error.message
        }
        busy = false
        render()
    }

    async function handleAction(action: string) {
        if (busy) return
        notice = ''
        const [name, key] = action.split(':')
        const isEditor = hasRole('editor')
        switch (name) {
            case 'nav':
                section = key
                openJobId = ''
                selectedId = 0
                return load()
            case 'view':
                if (!demo) break
                switchDemoUser(Number(key))
                return load()
            case 'close':
                dialog.close()
                return
            case 'newuser':
                if (hasRole('super-admin')) return openNewUserDialog()
                break
            case 'delete':
                if (hasRole('super-admin')) return openUserRemovalDialog(key)
                break
            case 'author':
            case 'removeAuthor':
                if (isEditor) return openAuthorDialog(key, name === 'removeAuthor')
                break
            case 'post':
                if (isEditor) return openArticleDialog(key)
                break
            case 'previewPost':
                if (isEditor) return previewArticle()
                break
            case 'editPost':
                if (isEditor) return closeArticlePreview()
                break
            case 'togglePost':
                if (isEditor) return togglePostVisibility()
                break
            case 'jobseo':
                return openJobSeoDialog(key)
            case 'langseo':
                return showSeoLanguage(key)
            case 'resetseo':
                if (isEditor) return resetSeoFields()
                break
            case 'scope':
                jobScope = key
                openJobId = ''
                vacancyFilters = blankVacancyFilters()
                break
            case 'clearfilters':
                vacancyFilters = blankVacancyFilters()
                break
            case 'addjob':
                return openVacancyDialog('new')
            case 'editjob':
                return openVacancyDialog(key)
            case 'syncjobs':
                return syncJobs()
            case 'reviewall':
                return analyseAll()
            case 'inspect': {
                const id = Number(key)
                const isListed = responsesTo(openJobId).some(application => application.id === id)
                if (hasRole('recruiter') && isListed) return inspectApplication(id)
                break
            }
            case 'select':
                selectedId = Number(key)
                break
            case 'job':
                openJobId = key
                selectedId = 0
                candidateFilters = blankCandidateFilters()
                reviewOrder = 'best'
                break
            case 'resetCandidates':
                candidateFilters = blankCandidateFilters()
                selectedId = 0
                break
            case 'back':
                openJobId = ''
                break
        }
        return runChange(name, key)
    }

    async function saveStory(params: FormData, key: string, status: string) {
        const field = (name: string) => formText(params, name)
        const title = field('title')
        const intro = field('intro')
        const body = field('body')
        const category = field('category')
        const tags = field('tags')
        const author = authors.find(row => String(row.id) === field('author'))
        if (!title) throw new Error('Укажи заголовок статьи.')
        if (!author || !category) throw new Error('Укажи автора и категорию.')
        if (status === 'published' && (!intro || !body)) throw new Error('Для публикации нужны анонс и текст.')
        const existing = posts.find(post => String(post.id) === key)
        const slug = existing?.slug || 'story-' + Date.now().toString(36)
        const date = existing?._status === 'published' && existing.date ? existing.date : new Date().toISOString()
        const data: any = {
            ...seoValuesFrom(params),
            hiddenFromSite: !!existing?.hiddenFromSite,
            title,
            slug,
            intro,
            body,
            category,
            tags,
            date,
            author: author.id,
            _status: status,
        }
        const cover = params.get('cover') as File
        if (cover?.size) data.cover = await uploadImage(cover, title)
        if (!demo) {
            await upsert('posts', existing?.id, data, status === 'draft' ? '?draft=true' : '')
            posts = await fetchAll(POSTS_QUERY)
        } else {
            const record = {
                ...existing,
                ...data,
                author: author.name,
                authorId: author.id,
                id: existing?.id || slug,
                changed: true,
            }
            const previous = posts
            posts = [record, ...posts.filter(post => post.id !== record.id)]
            try {
                saveDemoState()
            } catch (error) {
                posts = previous
                throw error
            }
            if (status === 'published') publishToLocalSite()
        }
        if (existing?.hiddenFromSite) notice = 'Изменения сохранены. Статья скрыта с сайта.'
        else if (status !== 'published') notice = 'Черновик сохранён'
        else notice = demo && !pairedWithLocalSite ? 'Статья опубликована в локальном списке' : 'Статья опубликована'
    }

    // In the local preview the public site runs on another origin, so changes reach it through a hidden iframe.
    function publishToLocalSite() {
        if (!pairedWithLocalSite) return
        const frame = document.createElement('iframe')
        frame.hidden = true
        frame.title = 'Обновление сайта'
        const publishedAuthors = authors.filter(author => postsBy(author).some(isPublicPost))
        const hidden = posts.filter(post => post.hiddenFromSite && post.id === 'story1').map(post => post.id)
        const changed = posts.filter(post => post.changed && isPublicPost(post))
        const finish = () => {
            window.removeEventListener('message', onMessage)
            frame.remove()
            clearTimeout(timeout)
        }
        const fail = () => {
            finish()
            notice = 'Изменения сохранены в панели. Открой локальный сайт и повтори сохранение.'
            render()
        }
        const onMessage = (event: MessageEvent) => {
            if (event.origin !== LOCAL_SITE_ORIGIN || event.source !== frame.contentWindow) return
            if (event.data === 'blog:saved') finish()
            if (event.data === 'blog:error') fail()
        }
        const timeout = setTimeout(fail, 8000)
        window.addEventListener('message', onMessage, {signal})
        frame.onload = () => frame.contentWindow?.postMessage(
            {type: 'blog:publish', posts: changed, hidden, authors: publishedAuthors, jobSEO: jobSeo},
            LOCAL_SITE_ORIGIN,
        )
        frame.src = LOCAL_SITE_ORIGIN + '/#receive-blog'
        document.body.append(frame)
    }

    async function saveUserAccess(kind: string, id: number, params: FormData) {
        if (!hasRole('super-admin') || id === currentUserId) throw new Error('Нельзя изменить собственный доступ.')
        const selectedRoles = params.getAll('role').map(String).filter(role => Object.hasOwn(ROLE_NAMES, role))
        if (kind !== 'delete' && !selectedRoles.length) throw new Error('Выбери хотя бы одну роль.')
        if (kind === 'newuser') {
            const email = formText(params, 'email').toLowerCase()
            if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Проверь адрес почты.')
            if (users.some(user => user.email.toLowerCase() === email)) {
                throw new Error('Сотрудник с такой почтой уже есть.')
            }
            const person = demo
                ? {id: Date.now(), email, roles: selectedRoles}
                : (await request('/api/users', {email, password: params.get('password'), roles: selectedRoles})).doc
            users = [...users, person]
            notice = 'Пользователь добавлен'
        } else if (kind === 'delete') {
            if (!demo) await request('/api/users/' + id, undefined, 'DELETE')
            users = users.filter(user => user.id !== id)
            notice = 'Пользователь удалён'
        } else {
            if (!demo) await request('/api/users/' + id, {roles: selectedRoles}, 'PATCH')
            users = users.map(user => user.id === id ? {...user, roles: selectedRoles} : user)
            notice = 'Роли сохранены'
        }
        if (demo && kind !== 'newuser' && !users.some(user => user.id === id && isRecruiter(user))) {
            owners = owners.map(owner => owner.staff === id ? {...owner, staff: defaultOwnerId} : owner)
        }
        saveDemoState()
    }

    async function handleSubmit(event: any) {
        event.preventDefault()
        if (busy) return
        const form = event.target
        const params = new FormData(form)
        const kind = form.dataset.kind || 'roles'
        busy = true
        try {
            if (kind === 'vacancy') {
                await saveVacancy(form.dataset.id, params)
            } else if (kind === 'jobseo') {
                await saveJobSeo(form.dataset.id, params)
            } else if (kind === 'author' || kind === 'removeAuthor') {
                await saveAuthor(form.dataset.id, params, kind === 'removeAuthor')
            } else if (kind === 'article') {
                if (!hasRole('editor')) throw new Error('Нет доступа.')
                await saveStory(params, form.dataset.id, event.submitter?.value === 'draft' ? 'draft' : 'published')
            } else {
                await saveUserAccess(kind, Number(form.dataset.user || form.dataset.id), params)
            }
            if (dialog.open) dialog.close()
        } catch (error: any) {
            if (dialog.open) {
                dialog.querySelector('.ts-error')!.textContent = error.message
                busy = false
                return
            }
            notice = error.message
        }
        busy = false
        render()
    }

    function handleClick(event: any) {
        const target = event.target.closest('[data-action]')
        if (target?.dataset.action === 'theme') theme.toggle()
        else if (target) void handleAction(target.dataset.action)
    }

    function handleSelectChange(event: any) {
        const {id, value} = event.target
        if (id === 'review-order') {
            reviewOrder = value
            render()
            app.querySelector?.<HTMLElement>('#review-order')?.focus({preventScroll: true})
        }
        if (['ts-view', 'ts-owner', 'ts-status'].includes(id)) void handleAction(id.slice('ts-'.length) + ':' + value)
    }

    function startPolling() {
        let polling = false
        const refresh = async () => {
            // Never replace the list under the recruiter's hands: skip while filters are focused or a dialog is open.
            const typing = document.activeElement?.closest('.candidate-tools')
            const interrupted = busy || dialog.open || typing || document.hidden
            if (polling || signal.aborted || interrupted || !hasRole('recruiter') || section !== 'inbox') return
            polling = true
            const before = JSON.stringify(applications)
            try {
                const entries = await request('/private/applications')
                if (busy || dialog.open || !hasRole('recruiter') || section !== 'inbox') return
                if (signal.aborted || before !== JSON.stringify(applications)) return
                const next = demo ? [...entries, ...applications.filter(application => !application.live)] : entries
                if (before === JSON.stringify(next)) return
                // A new application makes the batch review of its vacancy incomplete.
                const isNew = (application: any) => !applications.some(known => known.id === application.id)
                for (const jobId of Object.keys(reviewedJobs)) {
                    if (next.some(application => application.job === jobId && isNew(application))) {
                        delete reviewedJobs[jobId]
                    }
                }
                applications = next
                render()
            } catch {
                if (!signal.aborted && !busy && section === 'inbox') {
                    const status = app.querySelector('.ts-msg')
                    if (status) status.textContent = 'Отклики не обновились. Повторим автоматически.'
                }
            } finally {
                polling = false
            }
        }
        window.addEventListener('focus', refresh, {signal})
        document.addEventListener('visibilitychange', refresh, {signal})
        const interval = setInterval(refresh, 5000)
        signal.addEventListener('abort', () => clearInterval(interval))
    }

    // Listener order matters: input and change are handled by several listeners on the same element.
    app.addEventListener('input', onCandidateFilter, {signal})
    app.addEventListener('change', onCandidateFilter, {signal})
    app.addEventListener('input', onVacancyFilter, {signal})
    app.addEventListener('change', onVacancyFilter, {signal})
    // Close on a backdrop click only when the press also started there, so selecting text past the edge keeps the form.
    dialog.addEventListener('pointerdown', event => {
        pressStartedOnBackdrop = isBackdropEvent(event)
    }, {signal})
    dialog.addEventListener('click', event => {
        if (pressStartedOnBackdrop && isBackdropEvent(event) && !busy) dialog.close()
        pressStartedOnBackdrop = false
    }, {signal})
    dialog.addEventListener('input', refreshSeoPreview, {signal})
    dialog.onclose = releasePreviewUrl
    signal.addEventListener('abort', releasePreviewUrl)
    // Escape inside the article preview returns to the editor instead of closing the dialog.
    dialog.addEventListener('cancel', event => {
        if (!dialog.classList.contains('previewing')) return
        event.preventDefault()
        closeArticlePreview()
    }, {signal})
    for (const area of [app, dialog]) {
        area.addEventListener('click', handleClick, {signal})
        area.addEventListener('submit', handleSubmit, {signal})
    }
    app.addEventListener('change', handleSelectChange, {signal})
    if (!localOnly) startPolling()

    void load()
    return () => {
        abort.abort()
        dialog?.close()
    }
}
