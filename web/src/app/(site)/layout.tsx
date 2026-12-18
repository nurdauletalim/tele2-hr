import '@/ui/site.css'

// Applied before hydration so a saved dark theme does not flash light on load.
const THEME_BOOTSTRAP = 'try{if(localStorage.getItem("tele2-v7-theme")==="dark")' +
    'document.documentElement.dataset.theme="dark"}catch{}'

export const metadata = {
    title: 'Карьера в Tele2/ALTEL Казахстан | Tele2 Space',
    description: 'Карьера и вакансии Tele2 Казахстан',
    robots: {index: false, follow: false}
}

export default function Layout({children}: {children: React.ReactNode}) {
    return <html lang="ru" suppressHydrationWarning>
        <head>
            <script dangerouslySetInnerHTML={{__html: THEME_BOOTSTRAP}} />
        </head>
        <body>{children}</body>
    </html>
}
