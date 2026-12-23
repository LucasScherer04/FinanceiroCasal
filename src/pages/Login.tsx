import { useState, type FormEvent } from 'react'
import { HeartHouse } from '../components/HeartHouse'
import { Logo } from '../components/Logo'
import { Field, fieldCls, primaryBtn } from '../components/ui'
import { supabase } from '../lib/supabase'

// coração cheio da ilustração, na cor da logo
const FULL = [{ color: '#f43f5e', value: 100 }]

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) setError(error.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : error.message)
    setBusy(false)
  }

  return (
    <div className="mx-auto min-h-dvh max-w-md">
      <header className="pt-safe bg-brand px-5 text-white">
        <div className="pt-8 pb-7">
          <Logo className="h-12 w-12" />
          <h1 className="mt-4 text-[2.5rem] leading-none font-bold tracking-tight">Nosso Apê</h1>
          <p className="mt-2">Juntos até os R$ 100 mil.</p>
        </div>
        <HeartHouse target={100} parts={FULL} />
      </header>
      <form onSubmit={submit} className="mx-5 space-y-4 pt-6 pb-8">
        <Field label="E-mail">
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldCls}
          />
        </Field>
        <Field label="Senha">
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={fieldCls}
          />
        </Field>
        {error && <p role="alert" className="font-medium text-out">{error}</p>}
        <button disabled={busy} className={`${primaryBtn} min-h-12 w-full`}>
          {busy ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
