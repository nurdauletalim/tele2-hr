import {benefitsHTML, companyHTML, escapeHTML, storyText} from '../content/layout'
import {mountTheme} from './theme'
import {searchMeta, seoFields} from '../content/seo'
import {parseCatalog, type Catalog, type Job} from '../content/catalog'

export type Content = {
    catalog?: Catalog | null
    jobSEO?: Record<string, any>
    home: Record<string, any>
    posts: any[]
    authors: any[]
}

type Demo = {
    assets: Record<string, string>
    jobs: Job[]
    match: Record<string, string[]>
}

const SITE_PREVIEW_ORIGIN = 'http://127.0.0.1:4177'
const EDITOR_PREVIEW_ORIGIN = 'http://127.0.0.1:4178'
const STORAGE_PREFIX = 'space7-'
const CATALOG_RELOAD_KEY = 'reload-catalog'
const JOBS_PER_PAGE = 6
const MAX_RESUME_BYTES = 5 * 1024 * 1024
const JOB_CATEGORIES = ['IT', 'Tech', 'Back Office', 'Front Line']
const MATCH_SKILLS = [
    'SQL', 'Python', 'A/B-тесты', 'CRM', 'Мониторинг', '5G', 'Продажи', 'Excel', 'Jira', 'Figma', 'Power BI', 'LTE',
    'CVM', 'Управление проектами', 'Клиентский сервис', 'Go', 'Docker', 'Linux', 'Kafka', 'BPMN', 'UX', 'Маркетинг'
]
const IMAGE_DATA_URL = /^data:image\/(png|webp|jpeg);base64,[a-zA-Z0-9+/=]+$/
// The editor inlines the bundled seed cover; the site serves the same image as a static file.
const SEED_STORY_COVER = 'data:image/webp;base64,UklGRqTRAQBXRUJQVlA4IJjRAQBQEQmdASpiBHoFPj0ejEUi'

const LOGO_IMAGE = 'data:image/png;base64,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'
const LOGO = '<a class="logo" href="#home" aria-label="Tele2">' +
    '<span class="wordmark"><img src="' + LOGO_IMAGE + '" alt="Tele2"></span></a>'
const ARROW_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M5 19 19 5M6 5h13v13"/></svg>'
const BELL_ICON = '<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" ' +
    'fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M5 10a7 7 0 0 1 14 0c0 4 1 5 2 7H3c1-2 2-3 2-7ZM10 20q2 3 4 0"/></svg>'
const FOOTER = '<footer><div class="wrap line">' + LOGO +
    '<a href="https://www.instagram.com/tele2space/" target="_blank" rel="noopener">@tele2space</a>' +
    '<a href="https://www.instagram.com/altel.digital/" target="_blank" rel="noopener">@altel.digital</a>' +
    '<a href="https://tele2.kz/" target="_blank" rel="noopener">Tele2 Kazakhstan</a></div></footer>'

function isValidEmail(value: string) {
    return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)
}

function isValidPhone(value: string) {
    return value.length <= 24 && /^\+?[0-9() .-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ''))
}

function isValidResume(file: File | undefined) {
    return !!file?.size && file.size <= MAX_RESUME_BYTES && /\.(pdf|docx)$/i.test(file.name)
}

function readingMinutes(post: any) {
    return Math.ceil(post.body.split(/\s+/).length / 180)
}

function formatDate(value: string | number) {
    return new Date(value).toLocaleDateString('ru-RU')
}

function emptyFilter(): Record<string, string> {
    return {q: '', dir: '', cat: '', city: '', type: '', format: '', exp: ''}
}

export function mountPortal(initial: Content, copy: any, icons: any, demo?: Demo) {
    const abort = new AbortController()
    const signal = abort.signal
    const theme = mountTheme(signal)
    const query = (selector: string) => document.querySelector(selector) as any
    const app = query('#app')
    const modal = query('#modal') as HTMLDialogElement
    const assetURL = (name: string) => demo?.assets['/' + name] || '/' + name
    const mediaURL = (path: string) => demo?.assets[path] || path || ''
    const isSitePreview = !!demo && location.origin === SITE_PREVIEW_ORIGIN
    const isPairedPreview = isSitePreview && typeof fetch === 'function'
    const cleanPaths = !!location.pathname && location.pathname !== '/preview' && (!demo || isSitePreview)

    const site: any = {
        ...initial,
        jobs: demo?.jobs || initial.catalog?.jobs || [],
        sync: initial.catalog || {last: new Date(), error: ''}
    }
    let lang = loadValue('lang', 'RU')
    let page = 'home'
    let pageId = ''
    let pageNo = 1
    let sortBy = 'date'
    let filter = emptyFilter()
    let subscriptionFilters: Record<string, string> = {}
    let pickedSkills: string[] = []
    let toastTimer: any
    let pointerDownOutside = false
    const demoApplications: any[] = []

    function storeValue(key: string, value: unknown) {
        try {
            localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value))
        } catch {
            // Storage is optional: private browsing and blocked cookies must not break the site.
        }
    }

    function loadValue(key: string, fallback: any) {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_PREFIX + key) || 'null') ?? fallback
        } catch {
            return fallback
        }
    }

    // Only the paired loopback previews exchange published articles and SEO. No staff records or drafts.
    if (isSitePreview) {
        const sharedKeys = {
            posts: 'local-posts-v7',
            jobSEO: 'job-seo-v7',
            hidden: 'hidden-seed-v7',
            authors: 'local-authors-v7'
        }
        const writeShared = (key: string, value: unknown) =>
            localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value))

        const sanitizeJobSEO = (map: any) => Object.fromEntries(
            site.jobs.filter(job => map?.[job.id]).map(job => [job.id, seoFields(map[job.id])])
        )

        const sanitizeAuthors = (authors: any) => {
            if (!Array.isArray(authors)) return initial.authors
            return authors.filter(author => author && /^[a-z0-9-]+$/i.test(author.id) && author.name).map(author => ({
                id: String(author.id),
                name: String(author.name),
                position: String(author.position || ''),
                bio: String(author.bio || ''),
                photo: IMAGE_DATA_URL.test(author.photo) ? author.photo : ''
            }))
        }

        const sanitizePosts = (posts: any, authors: any[]) => {
            if (!Array.isArray(posts)) throw Error()
            return posts
                .filter(post => post && post._status === 'published' && /^[a-z0-9-]+$/.test(post.slug) &&
                    /^[a-z0-9-]+$/i.test(post.id) && authors.some(author => author.id === post.authorId))
                .map(post => ({
                    ...seoFields(post),
                    title: String(post.title),
                    body: String(post.body),
                    intro: String(post.intro),
                    category: String(post.category),
                    tags: String(post.tags || ''),
                    slug: String(post.slug),
                    id: String(post.id),
                    authorId: post.authorId,
                    author: authors.find(author => author.id === post.authorId).name,
                    date: /^\d{13}$/.test(String(post.date)) ? Number(post.date) : String(post.date),
                    cover: IMAGE_DATA_URL.test(post.cover) ? post.cover : '',
                    _status: 'published'
                }))
        }

        if (location.hash === '#receive-blog' && window.parent !== window) {
            window.addEventListener('message', event => {
                const {origin, source, data} = event
                if (origin !== EDITOR_PREVIEW_ORIGIN || source !== window.parent) return
                if (data?.type !== 'blog:publish') return
                try {
                    const authors = sanitizeAuthors(data.authors)
                    writeShared(sharedKeys.authors, authors)
                    writeShared(sharedKeys.jobSEO, sanitizeJobSEO(data.jobSEO))
                    writeShared(sharedKeys.hidden, data.hidden?.includes('story1') ? ['story1'] : [])
                    writeShared(sharedKeys.posts, sanitizePosts(data.posts, authors))
                    localStorage.setItem(STORAGE_PREFIX + CATALOG_RELOAD_KEY, String(Date.now()))
                    window.parent.postMessage('blog:saved', EDITOR_PREVIEW_ORIGIN)
                } catch {
                    window.parent.postMessage('blog:error', EDITOR_PREVIEW_ORIGIN)
                }
            }, {signal})
            return () => abort.abort()
        }

        const refreshSharedContent = () => {
            site.jobSEO = sanitizeJobSEO(loadValue(sharedKeys.jobSEO, {}))
            site.authors = sanitizeAuthors(loadValue(sharedKeys.authors, null))
            const shared = sanitizePosts(loadValue(sharedKeys.posts, []), site.authors)
            for (const post of shared) {
                if (post.id === 'story1' && post.cover.startsWith(SEED_STORY_COVER)) post.cover = '/story.webp'
            }
            const hidden = loadValue(sharedKeys.hidden, [])
            const seeded = initial.posts.filter(post =>
                !hidden.includes(post.id) && !shared.some(own => own.id === post.id || own.slug === post.slug))
            site.posts = [...shared, ...seeded].map(post => ({
                ...post,
                author: site.authors.find(author => author.id === post.authorId)?.name || post.author
            }))
        }

        refreshSharedContent()
        const watchedKeys = Object.values(sharedKeys).map(key => STORAGE_PREFIX + key)
        window.addEventListener('storage', event => {
            if (!watchedKeys.includes(event.key ?? '')) return
            refreshSharedContent()
            if (['home', 'post', 'blog', 'author', 'job'].includes(page)) render()
        }, {signal})
    }

    const t = (ru: string, kk: string, en: string) => lang === 'KK' ? kk : lang === 'EN' ? en : ru

    const directionNames = () => [
        t('IT и Data', 'IT және Data', 'IT & Data'),
        t('Сеть и технологии', 'Желі және технология', 'Network & Tech'),
        t('Бэк-офис', 'Бэк-офис', 'Back Office'),
        t('Клиентский сервис', 'Клиенттерге қызмет', 'Customer Care')
    ]
    const navLabels = () => ({
        home: t('Главная', 'Басты бет', 'Home'),
        jobs: t('Вакансии', 'Бос орындар', 'Vacancies'),
        about: t('О компании', 'Компания туралы', 'About us'),
        blog: t('Блог', 'Блог', 'Blog')
    })
    const formatLabels = () => ({
        hybrid: t('Гибрид', 'Аралас', 'Hybrid'),
        remote: t('Удалённо', 'Қашықтан', 'Remote'),
        office: t('Офис', 'Кеңсе', 'Office')
    })
    const employmentLabels = () => ({
        full: t('Полная', 'Толық', 'Full-time'),
        part: t('Частичная', 'Ішінара', 'Part-time'),
        project: t('Проектная', 'Жобалық', 'Project'),
        probation: t('Стажировка', 'Тағылымдама', 'Internship')
    })
    const allJobsLabel = () => t('Все вакансии', 'Барлық бос орындар', 'All vacancies')
    const allNewJobsLabel = () => t('Все новые вакансии', 'Барлық жаңа бос орындар', 'All new jobs')
    const subscribeLabel = () => t('Подписаться', 'Жазылу', 'Subscribe')
    const minutesLabel = () => t('мин', 'мин', 'min')
    const resumeError = () => t(
        'Выбери файл PDF или DOCX размером до 5 МБ.',
        '5 МБ-қа дейінгі PDF немесе DOCX файлын таңда.',
        'Choose a PDF or DOCX file up to 5 MB.'
    )
    const resumePrompt = () =>
        t('Выберите или перетащите файл', 'Файлды таңдаңыз немесе сүйреп әкеліңіз', 'Choose or drag a file')
    const resumeHint = () => t('PDF или DOCX, до 5 МБ', 'PDF немесе DOCX, 5 МБ дейін', 'PDF or DOCX, up to 5 MB')

    function vacancyCount(count: number) {
        return count + ' ' + t(russianVacancyNoun(count), 'бос орын', count === 1 ? 'job' : 'jobs')
    }

    function russianVacancyNoun(count: number) {
        if (count % 100 >= 11 && count % 100 <= 14) return 'вакансий'
        if (count % 10 === 1) return 'вакансия'
        if ([2, 3, 4].includes(count % 10)) return 'вакансии'
        return 'вакансий'
    }

    function icon(name: string, size = 20) {
        const shapes = (icons[name] || []).map(([tag, attributes]) => {
            const attributeList = Object.entries(attributes).map(([key, value]) => key + '="' + value + '"').join(' ')
            return '<' + tag + ' ' + attributeList + '/>'
        })
        return '<svg aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" ' +
            'stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
            shapes.join('') + '</svg>'
    }

    function actionButton(label: string | number, action: string, variant = 'dark', iconName = '') {
        const prefix = iconName ? icon(iconName) : ''
        return '<button type="button" class="btn ' + variant + '" data-do="' + action + '">' +
            prefix + label + '</button>'
    }

    function linkButton(label: string, hash: string, variant = 'dark') {
        return '<a class="btn ' + variant + '" href="#' + hash + '">' + label + '</a>'
    }

    const smartMatchButton = () =>
        actionButton(t('Умный подбор', 'Ақылды іріктеу', 'Smart match'), 'match', 'ai', 'Sparkles')
    const emptyState = (message: string) => '<div class="empty">' + escapeHTML(message) + '</div>'
    const pageSection = (title: string, html: string) =>
        '<section class="wrap inner"><h1>' + title + '</h1>' + html + '</section>'
    const notFoundSection = (label: string, hash: string) => pageSection('404', linkButton(label, hash))

    function cleanPath(key: string) {
        if (key === 'home') return '/'
        if (key === 'about' && !demo) return '/about'
        if (key === 'jobs') return '/vacancies'
        if (key === 'blog') return '/blog'
        if (key.startsWith('job/')) return '/vacancies/' + key.slice(4)
        if (key.startsWith('post/')) return '/blog/' + key.slice(5)
        if (key === 'subscribe') return '#subscribe'
        return '/#' + key
    }

    function siteLinks(html: string) {
        if (!cleanPaths) return html
        return html.replace(/href="#([a-z0-9/-]+)"/gi, (_, key) => 'href="' + cleanPath(key) + '"')
    }

    const findJob = (id: string): Job => site.jobs.find(job => job.id === id)
    const findPost = (key: string) => site.posts.find(post => post.id === key || post.slug === key)
    const findAuthor = (id: string) => site.authors.find(author => author.id === id)

    function toast(message: string) {
        const element = query('#toast')
        clearTimeout(toastTimer)
        element.textContent = message
        element.classList.add('on')
        toastTimer = setTimeout(() => element.classList.remove('on'), 3700)
    }

    function openModal(html: string) {
        const closeButton = '<button type="button" class="close" data-do="close" aria-label="Закрыть">' +
            icon('X') + '</button>'
        modal.className = ''
        modal.innerHTML = closeButton + siteLinks(html) + '<p class="err" role="alert"></p>'
        if (!modal.open) modal.showModal()
        modal.scrollTop = 0
    }

    function showError(message: string) {
        if (modal.open) {
            const element = query('.err')
            element.textContent = message
            element.scrollIntoView({block: 'nearest'})
        } else {
            toast(message)
        }
    }

    function header() {
        const isActive = (key: string) =>
            page === key || page === 'job' && key === 'jobs' || page === 'post' && key === 'blog'
        const links = Object.entries(navLabels())
            .map(([key, label]) => '<a class="' + (isActive(key) ? 'active' : '') + '" href="#' + key + '">' +
                label + '</a>')
            .join('')
        const languageButton = '<button data-do="lang" class="lang">' + icon('Globe', 18) + lang +
            icon('ChevronDown', 15) + '</button>'
        const subscribeLink = '<a class="account" aria-label="' + subscribeLabel() + '" href="#subscribe">' +
            BELL_ICON + '<span>' + subscribeLabel() + '</span></a>'
        const menuButton = '<button data-do="menu" class="burger" aria-label="Меню">' + icon('Menu', 25) + '</button>'
        return '<header><div class="wrap line">' + LOGO + '<nav>' + links + '</nav><div class="grow"></div>' +
            languageButton + theme.button(lang) + subscribeLink + menuButton + '</div></header>'
    }

    function catalogNotice() {
        if (site.sync.last) return ''
        const notice = t(
            'Каталог временно недоступен. Обнови страницу позже.',
            'Каталог уақытша қолжетімсіз.',
            'Catalogue temporarily unavailable.'
        )
        return '<div class="notice">' + notice + '</div>'
    }

    function directionTile(name: string, index: number) {
        const count = site.jobs.filter(job => job.dir === index).length
        return `<a class="tile c${index}" href="#jobs/${index}"><h3>${name}</h3><div>${vacancyCount(count)}</div>` +
            `<img src="${assetURL(index + '.webp')}" alt=""></a>`
    }

    function homePage() {
        const home = site.home
        const title = {
            directions: t('Выбери своё направление', 'Өз бағытыңды таңда', 'Find your team'),
            openRoles: t('Открытые вакансии', 'Бос орындар', 'Open roles'),
            opportunities: t('Территория возможностей', 'Мүмкіндіктер кеңістігі', 'Space to grow'),
            benefits: t('Что мы предлагаем', 'Біз не ұсынамыз', 'Benefits')
        }
        const directions = directionNames().map(directionTile).join('')
        const allJobsLink = linkButton(allJobsLabel(), 'jobs', 'soft')
        const latestJobs = site.jobs.slice(0, 3).map(jobRow).join('')
        const aboutLink = linkButton(navLabels().about, 'about')
        const opportunitiesImage = `<img loading="lazy" src="${assetURL('opportunities.webp')}" alt="">`
        const blog = site.posts.length ? blogStories() : ''
        return `<div class="hero"><div class="wrap heroInner">
            ${heroHTML(home)}
            </div></div>
            <section class="wrap dirs"><h2>${title.directions}</h2><div class="grid">${directions}</div></section>
            <section class="wrap">${catalogNotice()}<div class="line spread"><h2>${title.openRoles}</h2>${allJobsLink}</div>${latestJobs}</section>
            <section class="wrap"><div class="banner"><h2>${title.opportunities}</h2><p>${escapeHTML(home.evp)}</p>${aboutLink}${opportunitiesImage}</div></section>
            <section class="wrap"><h2>${title.benefits}</h2>${benefitsHTML(home.benefits, t)}</section>
            ${blog}`
    }

    function heroTitle(home: any) {
        return lang === 'RU' ? home.title : t('', 'Өзгер, өзің болып қал', 'Keep growing, stay yourself')
    }

    function heroPicture(photo: string) {
        if (photo) {
            return `<svg class="shape" viewBox="0 0 600 540" aria-hidden="true"><path fill="#05A5FF" d="M76 461C8 312 120 209 234 140S550 9 587 140S536 558 428 598L170 618Z"/></svg>` +
                `<img src="${escapeHTML(photo)}" alt="">`
        }
        const portrait = demo ? assetURL('portrait.webp') : '/portrait.webp?v=2'
        return `<svg class="shape" viewBox="0 0 600 540" aria-hidden="true">
                <defs>
                    <clipPath id="space-hero-frame">
                        <path d="M484 1365C391 1309 323 1229 279 1123L237 1137Q181 1163 132 1144L89 1128Q71 1123 82 1092L105 1023Q111 1006 139 983L218 923Q229 912 216 887C187 835 191 788 175 744L130 603C116 571 155 555 177 594L231 714L249 707L216 598C199 553 264 538 279 579L298 652C294 365 551 171 840 112C1280 22 1606 368 1530 838Q1481 1161 1180 1365Z"/>
                    </clipPath>
                </defs>
                <path fill="#05A5FF" d="M168 541C42 418 49 236 248 130C409 45 551 4 582 150C615 289 525 463 458 541Z"/>
                <g transform="translate(0 28.125) scale(.375)">
                    <image href="${portrait}" width="2048" height="1365" clip-path="url(#space-hero-frame)"/>
                </g>
            </svg>`
    }

    function heroHTML(home: any) {
        const words = heroTitle(home).split(' ')
        const accent = words.splice(lang === 'EN' ? -2 : -1).join(' ')
        const firstWord = words.shift()
        const underline = '<svg viewBox="0 0 238 27" preserveAspectRatio="none">' +
            '<path d="M5 20Q100 -1 231 8Q167 6 96 20" stroke="#12D14E" stroke-width="7" fill="none" ' +
            'stroke-linecap="round" stroke-linejoin="round"/></svg>'
        const headline = (firstWord ? escapeHTML(firstWord) + '<br>' : '') + escapeHTML(words.join(' ')) +
            ' <span>' + escapeHTML(accent) + underline + '</span>'
        const subtitle = t(
            home.subtitle,
            'Цифрлық сервистер жаса, байланысты дамыт және Tele2 Қазақстанда өз бағытыңды тап.',
            'Build digital products, connect people and find your path at Tele2 Kazakhstan.'
        )
        const jobsLabel = escapeHTML(t(home.cta, 'Бос орындар', 'Explore jobs')) +
            ' <small>' + site.jobs.length + '</small>'
        return `<div class="visual">${heroPicture(mediaURL(home.hero))}
            <svg viewBox="0 0 600 540" aria-hidden="true">
                <g stroke="#fff" fill="none" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
                    <path d="M117 152l-30 -36M95 181l-45 -13M148 130l-9 -41"/>
                    <path d="M482 55Q485 99 525 104Q483 106 478 151Q475 111 436 104Q476 98 482 55Z" fill="#0D0C0C" stroke-width="4" transform="translate(31 -25) rotate(12 480 103)"/>
                    <path d="M562 20Q563 38 579 40Q563 41 561 59Q560 43 544 40Q560 37 562 20Z" fill="#12D14E" stroke-width="3"/>
                </g>
                <path d="M90 465C-45 561 234 520 399 462C561 405 655 329 539 346" fill="none" stroke="white" stroke-width="5" stroke-linecap="round"/>
            </svg>
            </div>
            <div class="intro"><h1>${headline}</h1>
            <p>${escapeHTML(subtitle)}</p>
            <div class="line">${linkButton(jobsLabel, 'jobs', 'dark')}${smartMatchButton()}</div></div>`
    }

    function jobRow(job: Job) {
        const facts = [job.salary, job.skills, job.exp].filter(Boolean).map(escapeHTML).join(' · ')
        const terms = [employmentLabels()[job.type], formatLabels()[job.format]]
            .filter(Boolean)
            .map(escapeHTML)
            .join(' · ')
        const place = job.city ? icon('MapPin', 16) + escapeHTML(job.city) : ''
        return '<a class="row jobinfo" href="#job/' + escapeHTML(job.id) + '">' +
            '<div><div class="meta">' + place + '</div>' +
            '<h3>' + escapeHTML(job.title) + '</h3><p>' + facts + '</p><small>' + terms + '</small></div>' +
            '<span class="row-arrow">' + ARROW_ICON + '</span></a>'
    }

    function selectField(name: string, options: object, value: string, placeholder = '') {
        const placeholderOption = placeholder ? '<option value="">' + escapeHTML(placeholder) + '</option>' : ''
        const optionList = Object.entries(options).map(([key, label]) => {
            const selected = String(value) === key ? 'selected' : ''
            return '<option value="' + escapeHTML(key) + '" ' + selected + '>' + escapeHTML(label) + '</option>'
        })
        return '<div class="select"><select name="' + name + '" aria-label="' + escapeHTML(placeholder || name) + '">' +
            placeholderOption + optionList.join('') + '</select>' + icon('ChevronDown', 18) + '</div>'
    }

    function jobsPage() {
        const jobs: Job[] = site.jobs
        const presentOptions = (field: keyof Job, labels: Record<string, string>) =>
            Object.fromEntries(Object.entries(labels).filter(([key]) => jobs.some(job => job[field] === key)))
        const distinctValues = (field: keyof Job) =>
            Object.fromEntries([...new Set(jobs.map(job => job[field]).filter(Boolean))].map(value => [value, value]))
        const searchPlaceholder = t('Название или навык', 'Атауы немесе дағды', 'Job title or skill')
        const search = `<label class="search">${icon('Search')}<input placeholder="${searchPlaceholder}" ` +
            `name="q" value="${escapeHTML(filter.q)}"></label>`
        const direction = selectField('dir', directionNames(), filter.dir, t('Направление', 'Бағыт', 'Team'))
        const city = selectField('city', distinctValues('city'), filter.city, t('Город', 'Қала', 'City'))
        const experience = selectField('exp', distinctValues('exp'), filter.exp,
            t('Опыт работы', 'Жұмыс тәжірибесі', 'Experience'))
        const employment = selectField('type', presentOptions('type', employmentLabels()), filter.type,
            t('Занятость', 'Жұмыспен қамту', 'Employment'))
        const format = jobs.some(job => job.format)
            ? selectField('format', presentOptions('format', formatLabels()), filter.format,
                t('Формат работы', 'Жұмыс форматы', 'Workplace'))
            : ''
        const category = selectField('cat', JOB_CATEGORIES, filter.cat, t('Категория', 'Санат', 'Category'))
        return pageSection(navLabels().jobs, catalogNotice() + `<div id="filters">${search}
            ${direction}${city}${smartMatchButton()}
            ${experience}${employment}${format}${category}</div>
            <div id="results"></div>`)
    }

    function matchesFilter(job: Job) {
        // A category is another label for the direction index, so both filters compare against job.dir.
        const matchesSelects = ['dir', 'city', 'exp', 'type', 'format', 'cat']
            .every(field => !filter[field] || job[field === 'cat' ? 'dir' : field] == filter[field])
        if (!matchesSelects) return false
        const text = [job.title, job.body, job.skills, job.city].join(' ').toLowerCase()
        return filter.q.toLowerCase().trim().split(/\s+/).every(term => text.includes(term))
    }

    function compareJobs(a: Job, b: Job) {
        return sortBy === 'name' ? a.title.localeCompare(b.title, 'ru') : (b.date || '').localeCompare(a.date || '')
    }

    function pager(pageCount: number) {
        if (pageCount <= 1) return ''
        const buttons = Array.from({length: pageCount}, (_, index) =>
            actionButton(index + 1, 'num:' + (index + 1), pageNo === index + 1 ? 'dark' : 'soft'))
        return '<div class="line pager">' + buttons.join('') + '</div>'
    }

    function renderResults() {
        const found = site.jobs.filter(matchesFilter).sort(compareJobs)
        const pageCount = Math.ceil(found.length / JOBS_PER_PAGE)
        pageNo = Math.max(1, Math.min(pageCount, pageNo))

        const sortOptions = {
            date: t('Сначала новые', 'Алдымен жаңалары', 'Newest first'),
            name: t('По названию', 'Атауы бойынша', 'By title')
        }
        const controls = `<div class="line spread">
            <b>${vacancyCount(found.length)}</b>
            <div class="line result-actions">
                ${selectField('sort', sortOptions, sortBy)}
                ${actionButton(t('Сбросить', 'Тазарту', 'Reset'), 'reset', 'plain')}
                ${actionButton(BELL_ICON + subscribeLabel(), 'subscribe', 'subscribe-action')}
            </div>
        </div>`
        const summary = filter.dir !== '' ? '<p class="summary">' + escapeHTML(copy.dirs[filter.dir]) + '</p>' : ''
        const noResults = t(
            'Вакансий не нашлось. Измени фильтры или попробуй другой запрос.',
            'Бос орындар табылмады. Сүзгілерді өзгерт.',
            'No jobs found. Try different filters.'
        )
        const visible = found.slice((pageNo - 1) * JOBS_PER_PAGE, pageNo * JOBS_PER_PAGE)
        const rows = visible.map(jobRow).join('') || emptyState(noResults)
        query('#results').innerHTML = siteLinks(summary + controls + rows + pager(pageCount))
    }

    function jobMeta(job: Job) {
        const details = [
            job.salary,
            job.exp,
            employmentLabels()[job.type],
            formatLabels()[job.format],
            job.date && formatDate(job.date)
        ]
        return details.filter(Boolean).map(value => '<span>· ' + escapeHTML(value) + '</span>').join('')
    }

    function tagList(tags: string[]) {
        return tags.filter(Boolean).map(tag => '<span class="tag soft">' + escapeHTML(tag) + '</span>').join('')
    }

    function skillsBlock(skills: string) {
        if (!skills) return ''
        const tags = tagList(skills.split(/[,;\n]/).map(skill => skill.trim()))
        return '<h3>' + t('Какие навыки нужны', 'Қажетті дағдылар', 'Skills') + '</h3>' +
            '<div class="line">' + tags + '</div>'
    }

    // Only link to Sobes when the vacancy actually has a page there.
    function sobesLink(job: Job) {
        if (job.url !== 'https://tele2.sobes.kz/vacancy/' + job.id) return ''
        const label = t('Откликнуться на Sobes', 'Sobes арқылы өтінім беру', 'Apply on Sobes')
        return '<a class="btn soft" data-sobes href="' + escapeHTML(job.url) + '" target="_blank" ' +
            'rel="noopener noreferrer">' + label + ' ' + icon('ExternalLink', 18) + '</a>'
    }

    function jobPage(job: Job) {
        const textBlock = (title: string, text: string) =>
            text ? '<h3>' + title + '</h3><p class="pre">' + escapeHTML(text) + '</p>' : ''
        const backLink = linkButton(icon('ChevronLeft') + navLabels().jobs, 'jobs', 'plain')
        const category = job.dir < 0 ? '' : '<span class="tag c' + job.dir + '">' + JOB_CATEGORIES[job.dir] + '</span>'
        const place = job.city
            ? '<span class="place">' + icon('MapPin', 16) + ' ' + escapeHTML(job.city) + '</span>'
            : ''
        const description = textBlock(t('Описание вакансии', 'Вакансия сипаттамасы', 'Job description'), job.body)
        const skills = skillsBlock(job.skills)
        const conditions = textBlock(t('Условия', 'Шарттар', 'Conditions'), job.conditions)
        const apply = actionButton(t('Откликнуться', 'Өтінім беру', 'Apply'), 'apply:' + job.id, 'dark', 'Mail')
        const sobes = sobesLink(job)
        const meta = category + place + jobMeta(job)
        return `<section class="wrap inner narrow">${backLink}<h1>${escapeHTML(job.title)}</h1><div class="meta">${meta}</div>
            ${description}
            ${skills}
            ${conditions}
            <h3>${navLabels().about}</h3><p>${escapeHTML(copy.about)}</p>
            <div class="line apply-actions">${apply}${sobes}</div></section>`
    }

    function coverHTML(post: any, lazy = false) {
        if (!post.cover) {
            return '<div class="cover"><b>' + escapeHTML(post.category) + '</b>' +
                '<img alt="" src="' + assetURL('0.webp') + '"></div>'
        }
        const poster = post.cover.endsWith('/story-data-office.webp') ||
            post.cover === demo?.assets['/story-data-office.webp']
        const loading = lazy ? 'loading="lazy" ' : ''
        return '<img ' + loading + 'class="storyPhoto' + (poster ? ' storyPoster' : '') + '" ' +
            'src="' + escapeHTML(mediaURL(post.cover)) + '" alt="' + escapeHTML(post.author) + '">'
    }

    function articleCard(post: any) {
        const details = escapeHTML(post.category) + ' · ' + formatDate(post.date) + ' · ' +
            readingMinutes(post) + ' ' + minutesLabel()
        return '<a class="article" href="#post/' + escapeHTML(post.slug) + '">' + coverHTML(post) +
            '<div><h3>' + escapeHTML(post.title) + '</h3>' +
            '<small class="writer">' + escapeHTML(post.author) + '</small>' +
            '<small>' + details + '</small></div></a>'
    }

    function authorPhoto(author: any) {
        if (!author.photo) return ''
        return '<img class="author-photo" src="' + escapeHTML(mediaURL(author.photo)) + '" ' +
            'alt="' + escapeHTML(author.name) + '">'
    }

    function authorLink(post: any, withPhoto = true) {
        const author = findAuthor(post.authorId)
        if (!author) return ''
        const articleCount = site.posts.filter(other => other.authorId === author.id).length
        const articles = t('Статей', 'Мақала саны', 'Articles') + ' · ' + articleCount
        const photo = withPhoto ? authorPhoto(author) : ''
        return '<a class="byline" href="#author/' + escapeHTML(author.id) + '">' + photo +
            '<div><b>' + escapeHTML(author.name) + '</b><small>' + escapeHTML(author.position) + '</small>' +
            '<small>' + articles + '</small></div>' + ARROW_ICON + '</a>'
    }

    function featureStory(post: any, index: number) {
        const href = 'post/' + escapeHTML(post.slug)
        const title = escapeHTML(post.title)
        const category = post.category ? '<span>' + escapeHTML(post.category) + '</span>' : ''
        const meta = formatDate(post.date) + ' · ' + readingMinutes(post) + ' ' + minutesLabel()
        const intro = post.intro ? '<p>' + escapeHTML(post.intro) + '</p>' : ''
        const readLink = linkButton(t('Читать статью', 'Мақаланы оқу', 'Read article'), href, 'plain')
        return `<article class="feature-story" aria-labelledby="story-${index}">
            <a class="story-art" href="#${href}" aria-label="${title}" tabindex="-1">${coverHTML(post, true)}</a>
            <div class="story-copy">
            <div class="meta">${category}<small>${meta}</small></div>
            <h3 id="story-${index}"><a href="#${href}">${title}</a></h3>
            ${intro}${readLink}${authorLink(post, false)}
            </div></article>`
    }

    function blogStories() {
        const count = site.posts.length
        const carousel = count > 1
        const controls = carousel ? `<div class="story-nav">
            <button type="button" aria-label="${t('Предыдущая статья', 'Алдыңғы мақала', 'Previous article')}" aria-controls="stories" disabled>${icon('ChevronLeft')}</button>
            <span aria-live="polite" aria-atomic="true"><b>1</b> / ${count}</span>
            <button type="button" aria-label="${t('Следующая статья', 'Келесі мақала', 'Next article')}" aria-controls="stories">${icon('ChevronLeft')}</button>
            </div>` : ''
        const railAttributes = carousel ? 'tabindex="0" role="group" aria-labelledby="stories-heading"' : ''
        const stories = site.posts.map((post, index) => featureStory(post, index)).join('')
        return `<section class="wrap blog-stories" aria-labelledby="stories-heading">
            <h2 id="stories-heading">${navLabels().blog} Tele2 Space</h2>${controls}
            <div id="stories" ${railAttributes}>${stories}</div>
            </section>`
    }

    function bindStories() {
        const rail = document.getElementById('stories')!
        const [prev, next] = rail.parentElement!.querySelectorAll<HTMLButtonElement>('.story-nav button')
        const counter = rail.parentElement!.querySelector('.story-nav b')!
        const last = rail.children.length - 1
        const step = () => (rail.scrollWidth - rail.clientWidth) / last
        const current = () => Math.max(0, Math.min(last, Math.round(rail.scrollLeft / step())))
        const move = (delta: number) => rail.scrollTo({left: step() * (current() + delta)})

        prev.onclick = () => move(-1)
        next.onclick = () => move(1)
        rail.onscroll = () => {
            const index = current()
            if (index + 1 === Number(counter.textContent)) return
            counter.textContent = String(index + 1)
            prev.disabled = index <= 0
            next.disabled = index >= last
        }
        rail.onkeydown = event => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
            event.preventDefault()
            if (event.target !== rail) rail.focus({preventScroll: true})
            move(event.key === 'ArrowLeft' ? -1 : 1)
        }
    }

    function articlePage(post: any) {
        const author = findAuthor(post.authorId) || {}
        const backLink = linkButton(icon('ChevronLeft') + navLabels().blog, 'blog', 'plain')
        const authorName = `<a class="under" href="#author/${post.authorId}">${escapeHTML(author.name)}</a>`
        const meta = escapeHTML(post.category) + ' · ' + authorName + ' · ' + formatDate(post.date) + ' · ' +
            readingMinutes(post) + ' ' + minutesLabel()
        const heading = `${backLink}<h1>${escapeHTML(post.title)}</h1><div class="meta">${meta}</div>`
        const story = `<p><b>${escapeHTML(post.intro)}</b></p>${coverHTML(post)}` +
            `<article>${storyText(post.body, escapeHTML)}</article>`
        const download = post.document
            ? '<a class="btn soft" href="' + escapeHTML(mediaURL(post.document)) + '" download="Tele2.pdf">' +
            icon('Download') + 'PDF</a>'
            : ''
        const tags = `<div class="line">${tagList(post.tags.split(','))}</div>`
        const authorPanel = `<div class="panel">${authorLink(post)}<p>${escapeHTML(author.bio)}</p></div>`
        const jobsLink = linkButton(allJobsLabel(), 'jobs', 'blue')
        return `<section class="wrap inner narrow">${heading}${story}
            ${download}
            ${tags}${authorPanel}${jobsLink}</section>`
    }

    function blogPage() {
        const articles = site.posts.length
            ? '<div class="records">' + site.posts.map(articleCard).join('') + '</div>'
            : emptyState(t('Пока нет статей', 'Мақала жоқ', 'No articles'))
        return pageSection(navLabels().blog + ' Tele2 Space', articles)
    }

    function authorPage() {
        const author = findAuthor(pageId)
        if (!author) return notFoundSection(navLabels().blog, 'blog')
        document.title = author.name + ' | Tele2 Space'
        const intro = '<div class="author-intro">' + authorPhoto(author) +
            '<div><b>' + escapeHTML(author.position) + '</b>' +
            '<p class="summary">' + escapeHTML(author.bio) + '</p></div></div>'
        const articles = site.posts.filter(post => post.authorId === pageId).map(articleCard).join('')
        return pageSection(escapeHTML(author.name), intro +
            '<h2>' + t('Статьи автора', 'Автор мақалалары', 'Articles by this author') + '</h2>' +
            '<div class="records">' + articles + '</div>')
    }

    function subscriptionTokenPage() {
        const confirming = page === 'confirm'
        const title = confirming
            ? t('Подтверди подписку', 'Жазылымды раста', 'Confirm subscription')
            : t('Отписаться от вакансий', 'Жазылымнан бас тарту', 'Unsubscribe')
        const label = confirming ? t('Подтвердить', 'Растау', 'Confirm') : t('Отписаться', 'Бас тарту', 'Unsubscribe')
        return pageSection(title, actionButton(label, 'token', 'dark'))
    }

    async function postJSON(route: string, body: unknown) {
        const response = await fetch('/open/' + route, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(body),
            signal
        })
        const result = await response.json()
        if (!response.ok) throw Error(result.error)
        return result
    }

    function track(event: string) {
        if (demo) return
        void postJSON('event', {event}).catch(() => {})
        const analytics = window as any
        analytics.dataLayer?.push({event})
        analytics.amplitude?.track?.(event)
    }

    function describeFilters(filters: Record<string, string>) {
        const labels: Record<string, string> = {
            ...filters,
            dir: directionNames()[Number(filters.dir)] || '',
            cat: JOB_CATEGORIES[Number(filters.cat)] || '',
            type: employmentLabels()[filters.type],
            format: formatLabels()[filters.format]
        }
        return Object.keys(filters).filter(key => filters[key]).map(key => labels[key] || filters[key]).join(' · ')
    }

    function openApplyForm(job: Job) {
        const text = {
            title: t('Отклик на вакансию', 'Бос орынға өтінім', 'Apply for a job'),
            fullName: t('Имя и фамилия', 'Аты-жөнің', 'Full name'),
            namePlaceholder: t('Например, Алия Садыкова', 'Мысалы, Әлия Садықова', 'Your name'),
            phone: t('Телефон', 'Телефон', 'Phone'),
            resume: t('Резюме', 'Түйіндеме', 'Résumé'),
            removeFile: t('Убрать файл', 'Файлды жою', 'Remove file'),
            coverLetter: t('Мотивационное письмо', 'Мотивациялық хат', 'Cover letter'),
            optional: t('Необязательно', 'Міндетті емес', 'Optional'),
            motivation: t(
                'Почему тебе интересна эта вакансия?',
                'Бұл жұмыс саған неге қызықты?',
                'Why are you interested in this role?'
            ),
            consent: t(
                'Даю согласие на обработку персональных данных для рассмотрения отклика.',
                'Өтінімді қарау үшін жеке деректерімді өңдеуге келісемін.',
                'I consent to the processing of my personal data for this application.'
            ),
            submit: t('Отправить отклик', 'Өтінімді жіберу', 'Submit application')
        }
        const testNotice = demo ? '' : '<small>' + t(
            'Отклик останется на тестовом стенде. В Sobes он не отправляется.',
            'Өтінім сынақ жүйесінде қалады.',
            'This test application stays here and is not sent to Sobes.'
        ) + '</small>'
        openModal(`<h2>${text.title}</h2><form class="cv-form" data-form="apply" data-id="${escapeHTML(job.id)}" autocomplete="off">
            ${testNotice}
            <div class="cv-role"><b>${escapeHTML(job.title)}</b><span>${icon('MapPin', 15)} ${escapeHTML(job.city)}</span></div>
            <label>${text.fullName}<input name="fullName" maxlength="120" required placeholder="${text.namePlaceholder}"></label>
            <div class="cv-contacts"><label>Email<input name="email" type="email" maxlength="180" required placeholder="name@example.org"></label>
            <label>${text.phone}<input type="tel" name="phone" maxlength="24" required placeholder="+7 700 123 45 67"></label></div>
            <div><b>${text.resume}</b>
            <div class="cv-area"><label class="cv-file">${icon('CloudUpload', 25)}<span><b data-filename>${resumePrompt()}</b><small data-filesize>${resumeHint()}</small></span>
            <input name="resume" type="file" accept=".pdf,.docx" required></label>
            <button type="button" data-do="removeCV" aria-label="${text.removeFile}" hidden>${icon('X', 18)}</button></div></div>
            <label class="cv-letter"><span>${text.coverLetter} <small>${text.optional}</small></span>
            <textarea maxlength="2000" name="motivation" rows="3" placeholder="${text.motivation}"></textarea></label>
            <label class="check"><input type="checkbox" name="consent" required>${text.consent}</label>
            <button type="submit" disabled class="btn dark">${text.submit}</button>
            </form>`)
    }

    function showResume(input: HTMLInputElement) {
        const file = input.files?.[0]
        const invalid = !!file && !isValidResume(file)
        if (invalid) input.value = ''
        const attached = !!file && !invalid
        const area = modal.querySelector('.cv-area')!
        area.classList.toggle('has-cv', attached)
        area.querySelector('[data-filename]')!.textContent = attached ? file!.name : resumePrompt()
        const attachedHint = () => t('Файл прикреплён', 'Файл тіркелді', 'File attached') + ' · ' +
            Math.ceil(file!.size / 1024) + ' ' + t('КБ · Заменить', 'КБ · Ауыстыру', 'KB · Replace')
        area.querySelector('[data-filesize]')!.textContent = attached ? attachedHint() : resumeHint()
        area.querySelector('button')!.hidden = !attached
        query('.err').textContent = invalid ? resumeError() : ''
        if (input.form) updateSubmitState(input.form)
    }

    function updateSubmitState(form: HTMLFormElement) {
        const field = (name: string) => form.querySelector<HTMLInputElement>('input[name=' + name + ']')!
        const email = field('email')
        const applicantReady = () => field('fullName').value.trim() && isValidPhone(field('phone').value.trim()) &&
            isValidResume(field('resume').files?.[0])
        const ready = email.validity.valid && isValidEmail(email.value.trim()) && field('consent').checked &&
            (form.dataset.form === 'subscribe' || applicantReady())
        const submitButton = form.querySelector<HTMLButtonElement>('button[type=submit]')!
        submitButton.disabled = !ready || form.dataset.sending === 'yes'
    }

    async function hasResumeSignature(resume: File) {
        const bytes = new Uint8Array(await resume.slice(0, 5).arrayBuffer())
        const signature = String.fromCharCode(...bytes)
        return /\.pdf$/i.test(resume.name) ? signature === '%PDF-' : signature.startsWith('PK\x03\x04')
    }

    async function sendApplication(params: FormData, jobId: string, email: string) {
        const fullName = String(params.get('fullName') || '').trim()
        const phone = String(params.get('phone') || '').trim()
        const resume = params.get('resume') as File
        const motivation = String(params.get('motivation') || '').trim()
        if ([...motivation].length > 2000) throw Error('motivation')
        if (!fullName || fullName.length > 120) throw Error('name')
        if (!isValidPhone(phone)) throw Error('phone')
        if (!isValidResume(resume)) throw Error('resume')
        if (!await hasResumeSignature(resume)) throw Error('resume')
        if (demo && email === 'error@example.org') throw Error('unavailable')
        if (demo && !isPairedPreview) {
            const duplicate = demoApplications.some(application =>
                application.email === email && application.job === jobId)
            if (duplicate) throw Error('duplicate')
            demoApplications.push({job: jobId, email, fullName, phone, resume, motivation})
            return
        }
        params.set('motivation', motivation)
        params.set('job', jobId)
        params.set('email', email)
        params.set('fullName', fullName)
        params.set('phone', phone)
        const response = await fetch('/open/apply', {method: 'POST', body: params, signal})
        if (!response.ok) throw Error(response.status === 413 ? 'resume' : (await response.json()).error)
    }

    function scopeOption(value: string, label: string, description: string, checked: boolean) {
        return '<label class="option">' +
            '<input type="radio" name="scope" value="' + value + '" ' + (checked ? 'checked' : '') + '>' +
            '<span>' + escapeHTML(label) + '<small>' + escapeHTML(description) + '</small></span></label>'
    }

    function openSubscribeForm() {
        subscriptionFilters = Object.fromEntries(
            Object.entries(filter).map(([key, value]) => [key, value.trim()]).filter(([, value]) => value)
        )
        const summary = describeFilters(subscriptionFilters)
        const searchOption = summary
            ? scopeOption('search', t('По моему поиску', 'Менің іздеуім бойынша', 'Current search'), summary, true)
            : ''
        const allCities = t('Все города и направления', 'Барлық қалалар мен бағыттар', 'All cities and teams')
        const allJobsOption = scopeOption('all', allNewJobsLabel(), allCities, !summary)
        const chooseFilters = t('Выбрать фильтры в каталоге', 'Сүзгілерді таңдау', 'Choose filters')
        const filtersLink = summary ? '' : '<a href="#jobs" class="under">' + chooseFilters + '</a>'
        const demoHint = t(
            'Для демо используй вымышленный адрес.',
            'Демо үшін ойдан шығарылған мекенжайды пайдалан.',
            'Use a fictional email for this demo.'
        )
        const consent = t(
            'Согласен на обработку email и рассылку вакансий. Отписаться можно в любом письме.',
            'Email өңдеуге және хабарламалар алуға келісемін. Әр хатта жазылымнан бас тартуға болады.',
            'I consent to email processing and job alerts. Unsubscribe in any message.'
        )
        openModal('<h2>' + t('Вакансии на почту', 'Поштаға бос орындар', 'Email alerts') + '</h2>' +
            '<form data-form="subscribe">' + searchOption + allJobsOption + filtersLink +
            '<label>Email<input name="email" type="email" pattern=".+@.+[.].+" maxlength="180" ' +
            'placeholder="demo@example.org" required autocomplete="off"></label><small>' + demoHint + '</small>' +
            '<label class="check"><input type="checkbox" required name="consent">' + consent + '</label>' +
            '<button class="btn dark" type="submit" disabled>' + subscribeLabel() + '</button></form>')
    }

    function openSuccess(title: string, body: string) {
        openModal('<div class="success">' + icon('CircleCheck', 42) + '</div>' +
            '<h2>' + escapeHTML(title) + '</h2><p>' + escapeHTML(body) + '</p>' +
            linkButton(allJobsLabel(), 'jobs', 'dark'))
    }

    function openSkillMatch() {
        const intro = t(
            'Выбери знакомые навыки. Покажем вакансии, где они пригодятся.',
            'Дағдыларыңды таңда. Сәйкес бос орындарды көрсетеміз.',
            'Select skills to find roles that use them.'
        )
        const skillButtons = MATCH_SKILLS.map((skill, index) =>
            actionButton(escapeHTML(skill), 'pick:' + index, pickedSkills.includes(skill) ? 'dark' : 'soft'))
        const findButton = actionButton(t('Подобрать вакансии', 'Бос орындарды табу', 'Find jobs'), 'find', 'dark')
        openModal('<h2>Space Match</h2><p>' + intro + '</p>' +
            '<div class="line skills">' + skillButtons.join('') + '</div>' + findButton)
    }

    function matchCard(job: Job) {
        return '<a class="match" href="#job/' + job.id + '"><strong>' + escapeHTML(job.title) + '</strong>' +
            '<b>' + escapeHTML(job.city) + '</b><p>' + escapeHTML(job.skills) + '</p></a>'
    }

    async function openMatchedJobs() {
        const ids: string[] = demo
            ? Array.from(new Set(pickedSkills.flatMap(skill => demo.match[skill] || [])))
            : await postJSON('match', {skills: pickedSkills})
        const jobs = ids.map(findJob).filter(Boolean).slice(0, 5)
        const noMatches = t('Выбери другие навыки', 'Басқа дағдыларды таңда', 'Try other skills')
        const cards = jobs.map(matchCard).join('') || emptyState(noMatches)
        const editButton = actionButton(t('Изменить', 'Өзгерту', 'Edit'), 'match', 'soft')
        const shareButton = jobs.length
            ? actionButton(t('Поделиться', 'Бөлісу', 'Share'), 'share:' + jobs.map(job => job.id).join(','), 'dark')
            : ''
        openModal('<h2>Space Match</h2>' + cards + editButton + shareButton)
    }

    async function shareJobs(ids: string, button: HTMLElement) {
        const text = ids.split(',').map(findJob).map(job => job.title + ' ' + (job.url || '')).join('\n')
        track('share')
        try {
            await navigator.clipboard.writeText(text)
            button.textContent = t('Скопировано', 'Көшірілді', 'Copied')
        } catch {
            openModal('<textarea readonly>' + escapeHTML(text) + '</textarea>')
        }
    }

    async function submitToken() {
        if (demo) throw Error('demo')
        await postJSON(page, {token: pageId})
        const title = page === 'confirm'
            ? t('Подписка активна', 'Жазылым белсенді', 'Subscribed')
            : t('Подписка отменена', 'Жазылым тоқтатылды', 'Unsubscribed')
        openSuccess(title, 'Tele2 Space')
        history.replaceState(null, '', location.pathname)
        page = 'home'
        render()
    }

    function toggleSkill(index: number, button: HTMLElement) {
        const skill = MATCH_SKILLS[index]
        pickedSkills = pickedSkills.includes(skill)
            ? pickedSkills.filter(picked => picked !== skill)
            : [...pickedSkills, skill]
        button.className = 'btn ' + (pickedSkills.includes(skill) ? 'dark' : 'soft')
    }

    function currentPageMeta(job: Job | false, post: any) {
        if (page === 'about') {
            return {title: navLabels().about + ' | Tele2 Space', description: copy.about.split('. ')[0] + '.'}
        }
        if (job) return searchMeta('job', job, job.meta || site.jobSEO?.[pageId], lang)
        if (post) return searchMeta('post', post, post, lang)
        return null
    }

    function sectionMetaFields() {
        const home = site.home
        if (page === 'jobs') return {title: home.jobsTitle || 'Вакансии | Tele2 Space', description: home.jobsSeo}
        if (page === 'blog') return {title: home.blogTitle || 'Блог | Tele2 Space', description: home.blogSeo}
        return {title: home.seoTitle, description: home.seo}
    }

    function updateDocumentMeta(job: Job | false, post: any) {
        const meta = currentPageMeta(job, post)
        const fallback = sectionMetaFields()
        document.title = meta?.title || fallback.title
        const description = query('meta[name=description]')
        if (description) description.content = meta?.description || fallback.description || site.home.seo
    }

    function pageBody(job: Job | false, post: any) {
        switch (page) {
            case 'home':
                return homePage()
            case 'jobs':
                return jobsPage()
            case 'job':
                if (job) return jobPage(job)
                if (site.sync.last) return notFoundSection(navLabels().home, 'home')
                return pageSection(navLabels().jobs, catalogNotice())
            case 'about':
                return companyHTML(site.home, copy, assetURL, t)
            case 'blog':
                return blogPage()
            case 'post':
                return post ? articlePage(post) : notFoundSection(navLabels().home, 'home')
            case 'author':
                return authorPage()
            case 'unsubscribe':
            case 'confirm':
                return subscriptionTokenPage()
            default:
                return notFoundSection(navLabels().home, 'home')
        }
    }

    function render() {
        document.documentElement.lang = lang.toLowerCase()
        const job = page === 'job' && findJob(pageId)
        const post = page === 'post' && findPost(pageId)
        updateDocumentMeta(job, post)
        app.innerHTML = siteLinks(header() + '<main>' + pageBody(job, post) + '</main>' + FOOTER)
        if (page === 'jobs') renderResults()
        if (page === 'home' && site.posts.length > 1) bindStories()
    }

    function routeFromPath() {
        const [, section, key] = (location.pathname || '/').split('/')
        if (section === 'about') return 'about'
        if (section === 'vacancies') return key ? 'job/' + key : 'jobs'
        if (section === 'blog') return key ? 'post/' + key : 'blog'
        return 'home'
    }

    function route() {
        modal.close()
        const previousPage = page
        const [nextPage, nextId = ''] = (location.hash.slice(1) || routeFromPath()).split('/')
        page = nextPage
        pageId = nextId
        if (page === 'jobs' && (pageId || previousPage !== 'job')) {
            filter = emptyFilter()
            if (/^[0-3]$/.test(pageId)) filter.dir = pageId
            pageNo = 1
        }
        if (page !== 'jobs' && page !== 'job') filter = emptyFilter()
        render()
        scrollTo(0, 0)
        if (page === 'job' && findJob(pageId)) track('job_view')
        if (page === 'post') track('article_view')
    }

    function handleLinkClick(event: MouseEvent, link: HTMLAnchorElement) {
        if (link.hasAttribute('data-sobes')) track('apply_click')
        if (link.hash === '#subscribe') {
            event.preventDefault()
            openSubscribeForm()
            return
        }
        modal.close()
        const plainClick = !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
        if (cleanPaths && demo && link.origin === location.origin && !link.hasAttribute('download') && plainClick) {
            event.preventDefault()
            history.pushState(null, '', link.href)
            route()
            return
        }
        if (link.hash && link.hash === location.hash) route()
    }

    function openLanguagePicker() {
        const languages = [['KK', 'Қазақша'], ['RU', 'Русский'], ['EN', 'English']]
            .map(([code, name]) => actionButton(name, 'set:' + code, code === lang ? 'blue' : 'soft'))
        openModal('<h3>Тіл · Язык · Language</h3><div class="line">' + languages.join('') + '</div>')
    }

    function openMenu() {
        const links = Object.entries(navLabels()).map(([key, label]) => linkButton(label, key, 'soft'))
        openModal('<div class="stack">' + links.join('') + '</div>')
    }

    async function runAction(action: string, argument: string, button: HTMLElement) {
        switch (action) {
            case 'theme':
                theme.toggle()
                break
            case 'subscribe':
                openSubscribeForm()
                break
            case 'apply':
                track('apply_click')
                openApplyForm(findJob(argument))
                break
            case 'removeCV': {
                const input = modal.querySelector<HTMLInputElement>('input[name=resume]')!
                input.value = ''
                showResume(input)
                input.focus()
                break
            }
            case 'close':
                modal.close()
                break
            case 'token':
                await submitToken()
                break
            case 'menu':
                openMenu()
                break
            case 'lang':
                openLanguagePicker()
                break
            case 'set':
                lang = argument
                storeValue('lang', lang)
                modal.close()
                render()
                track('lang_change')
                break
            case 'num':
                pageNo = +argument
                renderResults()
                query('#filters').scrollIntoView()
                break
            case 'reset':
                filter = emptyFilter()
                sortBy = 'date'
                pageNo = 1
                render()
                break
            case 'match':
                openSkillMatch()
                track('match')
                break
            case 'pick':
                toggleSkill(+argument, button)
                break
            case 'find':
                await openMatchedJobs()
                break
            case 'share':
                await shareJobs(argument, button)
                break
        }
    }

    async function handleClick(event: MouseEvent) {
        const target = event.target as Element
        const link = target.closest('a')
        if (link) return handleLinkClick(event, link)
        const button = target.closest<HTMLElement>('[data-do]')
        if (!button) return
        const [action, argument] = button.dataset.do!.split(':')
        try {
            await runAction(action, argument, button)
        } catch {
            showError(t(
                'Не удалось выполнить действие. Проверь ссылку или повтори позже.',
                'Сілтемені тексеріп, қайталап көр.',
                'Check the link or try again later.'
            ))
        }
    }

    function handleFilterInput(event: any) {
        const control = event.target
        if (control.name === 'sort') sortBy = control.value
        else if (control.closest('#filters')) filter[control.name] = control.value
        else return
        pageNo = 1
        renderResults()
    }

    function submitError(code: string) {
        const messages = {
            motivation: t(
                'Сократи письмо до 2 000 символов.',
                'Хатты 2 000 таңбаға дейін қысқарт.',
                'Use up to 2,000 characters.'
            ),
            name: t('Введи имя и фамилию.', 'Аты-жөніңді жаз.', 'Enter your name.'),
            phone: t('Проверь номер телефона.', 'Телефон нөмірін тексер.', 'Check your phone number.'),
            resume: resumeError(),
            duplicate: t(
                'Ты уже откликался на эту вакансию с этого адреса.',
                'Бұл поштадан өтінім жіберілген.',
                'You already applied with this email.'
            ),
            closed: t('Приём откликов завершён.', 'Өтінім қабылдау тоқтатылды.', 'This job has closed.'),
            invalid: t('Проверь email и согласие.', 'Пошта мен келісімді тексер.', 'Check your email and consent.')
        }
        return messages[code] || t(
            'Не удалось подтвердить отправку. Проверь соединение и повтори попытку.',
            'Жіберу расталмады. Қайталап көр.',
            'Could not confirm submission. Try again.'
        )
    }

    function applicationReceived(jobId: string) {
        const note = demo && !isPairedPreview
            ? t(
                'Резюме прикреплено только в этой вкладке. Данные не отправлены работодателю.',
                'Түйіндеме тек осы бетте тіркелді. Деректер жұмыс берушіге жіберілген жоқ.',
                'Résumé attached in this tab only. Nothing was sent to the employer.'
            )
            : t(
                'Отклик с резюме сохранён на тестовом стенде.',
                'Өтінім мен түйіндеме сынақ серверінде сақталды.',
                'Application and résumé saved on the test server.'
            )
        const title = t('Тестовый отклик принят', 'Сынақ өтінімі қабылданды', 'Test application received')
        openSuccess(title, (findJob(jobId)?.title || '') + ' · ' + note)
    }

    function subscriptionSaved(filters: Record<string, string>) {
        const title = demo
            ? t('Подписка сохранена в демо', 'Демо жазылым сақталды', 'Saved in demo')
            : t('Проверь почту', 'Поштаңды тексер', 'Check your email')
        const note = demo
            ? t('В автономной версии письма не отправляются.', 'Демо хат жібермейді.',
                'Offline preview sends no email.')
            : t(
                'Для новой подписки открой письмо в Mailpit и подтверди адрес в течение суток.',
                'Mailpit арқылы бір тәулік ішінде раста.',
                'For a new alert, confirm via Mailpit within 24 hours.'
            )
        openSuccess(title, (describeFilters(filters) || allNewJobsLabel()) + ' · ' + note)
    }

    async function handleSubmit(event: SubmitEvent) {
        event.preventDefault()
        const form = event.target as HTMLFormElement
        const params = new FormData(form)
        const email = String(params.get('email') || '').trim().toLowerCase()
        const kind = form.dataset.form!
        const jobId = form.dataset.id!
        const consent = params.has('consent')
        const filters = params.get('scope') === 'search' ? subscriptionFilters : {}
        const submitButton = form.querySelector('button[type=submit]') as HTMLButtonElement
        if (form.dataset.sending === 'yes') return
        form.dataset.sending = 'yes'
        submitButton.disabled = true
        try {
            if (!isValidEmail(email) || !consent) throw Error('invalid')
            if (kind === 'apply') {
                await sendApplication(params, jobId, email)
            } else if (demo) {
                if (email === 'error@example.org') throw Error('unavailable')
                const saved = loadValue('demo', [])
                saved.push({op: kind, email, filters})
                localStorage.setItem(STORAGE_PREFIX + 'demo', JSON.stringify(saved))
            } else {
                await postJSON(kind, {email, filters, consent})
            }
            if (!form.isConnected) return
            track(kind === 'apply' ? 'apply_success' : 'subscribe')
            if (kind === 'apply') applicationReceived(jobId)
            else subscriptionSaved(filters)
        } catch (error: any) {
            if (!form.isConnected) return
            showError(submitError(error.message))
        } finally {
            delete form.dataset.sending
            updateSubmitState(form)
        }
    }

    function isOutsideDialog(event: MouseEvent) {
        const bounds = modal.getBoundingClientRect()
        const outsideBounds = event.clientX < bounds.left || event.clientX >= bounds.right ||
            event.clientY < bounds.top || event.clientY >= bounds.bottom
        return event.target === modal && outsideBounds
    }

    // Vertical covers uploaded in the CMS are posters: show them whole instead of cropping to a wide frame
    function markPoster(image: EventTarget | null) {
        if (!(image instanceof HTMLImageElement)) return
        if (!image.classList.contains('storyPhoto') || image.closest('.byline')) return
        if (image.naturalHeight > image.naturalWidth) image.classList.add('storyPoster')
    }

    async function fetchCatalog() {
        const response = await fetch('/open/catalog', {cache: 'no-store', signal})
        if (!response.ok) throw Error()
        const catalog = parseCatalog(await response.json())
        site.jobs = catalog.jobs
        site.sync = catalog
        storeValue('catalog', catalog)
        if (demo) {
            demo.match = Object.create(null)
            for (const job of site.jobs) {
                for (const skill of job.skills.split(/,\s*/)) {
                    if (skill) (demo.match[skill] ??= []).push(job.id)
                }
            }
        }
    }

    function catalogRefreshAllowed() {
        if (document.hidden || signal.aborted) return false
        if (demo) return true
        if (page !== 'job' && page !== 'jobs' && page !== 'home') return false
        // Re-rendering the catalog would drop the focus and the half-typed search.
        return !(page === 'jobs' && document.activeElement?.matches('input,select'))
    }

    async function refreshCatalog() {
        if (!catalogRefreshAllowed()) return
        const catalogState = () => JSON.stringify([site.jobs, !!site.sync.last])
        const before = catalogState()
        try {
            await fetchCatalog()
            if (signal.aborted || before === catalogState()) return
            if (modal.open) modal.addEventListener('close', render, {signal, once: true})
            else render()
        } catch {
            // Keep showing the current catalog; the next focus or visibility change retries.
        }
    }

    async function start() {
        if (!demo && initial.catalog) {
            storeValue('catalog', initial.catalog)
        } else if (!demo || isPairedPreview) {
            try {
                await fetchCatalog()
            } catch {
                let cached: Catalog | null = null
                try {
                    cached = parseCatalog(loadValue('catalog', null))
                } catch {
                    // No usable offline copy.
                }
                site.jobs = cached?.jobs || demo?.jobs || []
                site.sync = {last: cached?.last, error: 'offline'}
            }
        }
        if (!signal.aborted) {
            route()
            track('visit')
        }
    }

    modal.addEventListener('pointerdown', event => {
        pointerDownOutside = isOutsideDialog(event)
    }, {signal})
    document.addEventListener('load', event => markPoster(event.target), {capture: true, signal})
    modal.addEventListener('click', event => {
        const hasForm = () => modal.querySelector('.cv-form') || modal.querySelector('form[data-form="subscribe"]')
        if (pointerDownOutside && isOutsideDialog(event) && hasForm()) modal.close()
        pointerDownOutside = false
    }, {signal})
    for (const type of ['input', 'change']) {
        modal.addEventListener(type, event => {
            const input = event.target as HTMLInputElement
            if (!input.form?.dataset.form) return
            if (input.name === 'resume' && type === 'change') showResume(input)
            else updateSubmitState(input.form)
        }, {signal})
    }
    document.addEventListener('click', handleClick, {signal})
    app.addEventListener('input', handleFilterInput, {signal})
    modal.addEventListener('submit', handleSubmit, {signal})
    if (cleanPaths && demo) window.addEventListener('popstate', route, {signal})
    else window.addEventListener('hashchange', route, {signal})
    if (!demo || isPairedPreview) {
        window.addEventListener('focus', refreshCatalog, {signal})
        document.addEventListener('visibilitychange', refreshCatalog, {signal})
        window.addEventListener('storage', event => {
            if (event.key === STORAGE_PREFIX + CATALOG_RELOAD_KEY) void refreshCatalog()
        }, {signal})
    }

    void start()
    return () => {
        abort.abort()
        clearTimeout(toastTimer)
    }
}
