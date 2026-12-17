'use client'
import {useState,type FormEvent} from 'react'
import styles from './login.module.css'

export default function Login(){
 const [busy,setBusy]=useState(false)
 const [message,show]=useState('')
 async function signIn(event:FormEvent<HTMLFormElement>){
  event.preventDefault()
  if(busy)return
  const data=new FormData(event.currentTarget)
  setBusy(true)
  show('')
  try{
   const response=await fetch('/api/users/login',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({email:String(data.get('email')).trim(),password:data.get('password')}),
    cache:'no-store',signal:AbortSignal.timeout(12000)
   })
   if(response.ok&&(await response.json()).user?.id){
    window.location.replace('/desk')
    return
   }
   show(response.status===429||response.status===423?'Слишком много попыток. Попробуй позже.':
     response.status>=500?'Сервис временно недоступен. Проверь соединение и попробуй снова.':'Проверь почту и пароль.')
  }catch{show('Не удалось подключиться. Попробуй снова.')}
  setBusy(false)
 }
 return <main className={styles.page}>
  <form className={styles.card} onSubmit={signIn} method="post">
   <strong>Tele2 Space</strong>
   <h1>Вход для команды</h1>
   <label>Рабочая почта<input type="email" name="email" required autoComplete="username" placeholder="name@company.kz"/></label>
   <label>Пароль<input type="password" name="password" required autoComplete="current-password"/></label>
   {message&&<p role="alert">{message}</p>}
   <button disabled={busy}>{busy?'Входим…':'Войти'}</button>
  </form>
 </main>
}
