// Markup shared by Next and the standalone preview. Only fixed artwork and escaped text are inserted.
type Translate = (ru: string, kk: string, en: string) => string

const russianOnly: Translate = ru => ru

const BENEFIT_ICON_PATHS = [
    'M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7',
    'M3 18h5V13h5V8h7M14 3h7v7',
    'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M8.5 3a4 4 0 1 0 .01 0M16 3a4 4 0 0 1 0 8m1 3q5 1 5 7',
    'M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13ZM5 11h4l2-4 2 8 2-4h4',
    'M2 8q10-9 20 0M5 12q7-7 14 0M8 16q4-4 8 0M12 20h.01',
    'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',
    'M3 8h18v5H3zM5 13v8h14v-8M12 8v13M12 8C1 8 6-3 12 8c6-11 11 0 0 0'
]

const SENTENCE_BREAK = /(?<=[.!?])\s+/

export function escapeHTML(value: unknown) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;')
}

export function storyText(body: string, escape: (text: string) => string) {
    return body.split(/\n+/)
        .map(line => line.startsWith('## ') ? '<h3>' + escape(line.slice(3)) + '</h3>' : '<p>' + escape(line) + '</p>')
        .join('')
}

function benefitIcon(index: number) {
    const path = BENEFIT_ICON_PATHS[index % BENEFIT_ICON_PATHS.length]
    return '<svg aria-hidden="true" width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
        'stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>'
}

function benefitCard(line: string, index: number, t: Translate) {
    const [heading, ...rest] = line.split('|')
    const [lead, ...details] = rest.join('|').trim().split(SENTENCE_BREAK)
    const summary = '<summary><span>' + t('Подробнее', 'Толығырақ', 'Read more') + '</span>' +
        '<span>' + t('Свернуть', 'Жинау', 'Show less') + '</span></summary>'
    const more = details.length ? '<details>' + summary + '<p>' + escapeHTML(details.join(' ')) + '</p></details>' : ''
    return '<article class="benefit"><span class="benefit-icon">' + benefitIcon(index) + '</span>' +
        '<h3>' + escapeHTML(heading.trim()) + '</h3><p>' + escapeHTML(lead) + '</p>' + more + '</article>'
}

export function benefitsHTML(raw: string, t: Translate = russianOnly) {
    const cards = raw.split('\n')
        .filter(line => line.trim())
        .map((line, index) => benefitCard(line, index, t))
    return '<div class="benefit-grid">' + cards.join('') + '</div>'
}

export function companyHTML(home: any, copy: any, asset = (path: string) => '/' + path, t: Translate = russianOnly) {
    const allJobs = t('Все вакансии', 'Барлық бос орындар', 'All vacancies')
    const jobsLink = (variant: string) =>
        '<a class="btn ' + variant + '" href="#jobs">' + allJobs + ' <span aria-hidden="true">↗</span></a>'
    const [lead, ...about] = String(copy.about).split(SENTENCE_BREAK)
    const values = copy.culture.map(([name, info]: string[], index: number) =>
        '<article><span aria-hidden="true">' + String(index + 1).padStart(2, '0') + '</span>' +
        '<h3>' + escapeHTML(name) + '</h3><p>' + escapeHTML(info) + '</p></article>')

    const hero = '<section class="company-hero"><div><h1>' + t('О компании', 'Компания туралы', 'About us') + '</h1>' +
        '<p class="company-lead">' + escapeHTML(lead) + '</p><p>' + escapeHTML(about.join(' ')) + '</p>' +
        jobsLink('dark') + '</div><div class="company-orbit" aria-hidden="true">' +
        '<img src="' + escapeHTML(asset('1.webp')) + '" alt=""></div></section>'
    const evp = '<section class="company-evp">' +
        '<h2>' + t('Территория возможностей', 'Мүмкіндіктер кеңістігі', 'Space to grow') + '</h2>' +
        '<p>' + escapeHTML(home.evp) + '</p></section>'
    const culture = '<section><h2>' + t('Культура и развитие', 'Мәдениет және даму', 'Culture and growth') + '</h2>' +
        '<div class="value-grid">' + values.join('') + '</div></section>'
    const benefits = '<section><h2>' + t('Условия и бенефиты', 'Жеңілдіктер', 'Benefits') + '</h2>' +
        '<p class="benefit-note">Набор программ и льгот зависит от позиции и формата работы. ' +
        'Подробности уточни у рекрутера.</p>' +
        benefitsHTML(home.benefits, t) + '</section>'
    const office = '<section class="company-office">' +
        '<div><h2>' + t('Выбирай пространство под задачу', 'Жұмыс кеңістігі', 'Workspace') + '</h2>' +
        '<p>' + escapeHTML(copy.office) + '</p>' + jobsLink('blue') + '</div>' +
        '<img loading="lazy" src="' + escapeHTML(asset('hero.webp')) + '" alt=""></section>'

    return '<div class="wrap company">' + hero + evp + culture + benefits + office + '</div>'
}
