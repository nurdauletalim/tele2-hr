'use client'
import {useState, type FormEvent} from 'react'
import styles from './login.module.css'

function failureMessage(status: number) {
    if (status === 429 || status === 423) return 'Слишком много попыток. Попробуй позже.'
    if (status >= 500) return 'Сервис временно недоступен. Проверь соединение и попробуй снова.'
    return 'Проверь почту и пароль.'
}

export default function Login() {
    const [busy, setBusy] = useState(false)
    const [message, setMessage] = useState('')

    async function signIn(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (busy) return
        const data = new FormData(event.currentTarget)
        setBusy(true)
        setMessage('')
        try {
            const response = await fetch('/api/users/login', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({email: String(data.get('email')).trim(), password: data.get('password')}),
                cache: 'no-store',
                signal: AbortSignal.timeout(12000)
            })
            if (response.ok && (await response.json()).user?.id) {
                window.location.replace('/desk')
                return
            }
            setMessage(failureMessage(response.status))
        } catch {
            setMessage('Не удалось подключиться. Попробуй снова.')
        }
        setBusy(false)
    }

    return <main className={styles.page}>
        <form className={styles.card} onSubmit={signIn} method="post">
            <strong>Tele2 Space</strong>
            <h1>Вход для команды</h1>
            <label>
                Рабочая почта
                <input type="email" name="email" required autoComplete="username" placeholder="name@company.kz" />
            </label>
            <label>Пароль<input type="password" name="password" required autoComplete="current-password" /></label>
            {message && <p role="alert">{message}</p>}
            <button disabled={busy}>{busy ? 'Входим…' : 'Войти'}</button>
        </form>
    </main>
}
