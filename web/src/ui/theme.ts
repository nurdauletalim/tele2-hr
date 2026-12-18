// The header is re-rendered on navigation, so only the switch is updated on theme changes:
// filters, keyboard focus, scroll position and drafts stay intact.
export function mountTheme(signal: AbortSignal) {
    const storageKey = 'tele2-v7-theme'
    const root = document.documentElement
    let dark = false

    try {
        dark = localStorage.getItem(storageKey) === 'dark'
    } catch {
        // Storage is blocked in some privacy modes; the theme then just isn't persisted.
    }

    function apply() {
        if (root.dataset) root.dataset.theme = dark ? 'dark' : 'light'
        document.querySelector('.theme-toggle')?.setAttribute?.('aria-checked', String(dark))
    }

    function toggle() {
        dark = !dark
        apply()
        try {
            localStorage.setItem(storageKey, dark ? 'dark' : 'light')
        } catch {
        }
    }

    function copyFor(lang: string) {
        if (lang === 'KK') return {label: 'Қараңғы тақырып', title: 'Тақырыпты ауыстыру'}
        if (lang === 'EN') return {label: 'Dark mode', title: 'Switch theme'}
        return {label: 'Тёмная тема', title: 'Переключить тему'}
    }

    function button(lang = 'RU') {
        const {label, title} = copyFor(lang)
        const sun = '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/>'
            + '<path d="M12 1.5v2.2M12 20.3v2.2M1.5 12h2.2M20.3 12h2.2M4.6 4.6l1.55 1.55M17.85 17.85l1.55 1.55M4.6 19.4l1.55-1.55M17.85 6.15l1.55-1.55"/></svg>'
        const moon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 14A9.25 9.25 0 0 1 10 3a9.25 9.25 0 1 0 11 11Z"/></svg>'
        return '<button type="button" class="theme-toggle" data-action="theme" data-do="theme" role="switch"'
            + ' aria-checked="' + dark + '" aria-label="' + label + '" title="' + title + '">'
            + sun + moon + '</button>'
    }

    apply()
    window.addEventListener('storage', event => {
        if (event.key === storageKey || event.key === null) {
            dark = event.newValue === 'dark'
            apply()
        }
    }, {signal})

    return {button, toggle}
}
