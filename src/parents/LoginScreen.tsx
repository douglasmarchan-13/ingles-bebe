import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { Mascot } from '../components/Mascot.tsx'
import { sendPasswordReset, signIn, signUp } from '../data/auth.ts'
import { useSession } from '../state/session.ts'
import styles from './parents.module.css'

type Mode = 'signIn' | 'signUp' | 'reset'

const MIN_PASSWORD = 8

/** Inicio de sesión y registro del adulto. Los niños nunca tienen cuenta. */
export function LoginScreen() {
  const navigate = useNavigate()
  const status = useSession((s) => s.status)
  const unlockParents = useSession((s) => s.unlockParents)
  const [mode, setMode] = useState<Mode>('signIn')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  // Ya hay sesión: continuar donde corresponda.
  if (status === 'needsFamily') return <Navigate to="/parents/setup" replace />
  if (status === 'ready') return <Navigate to="/parents" replace />

  const switchMode = (next: Mode) => {
    setMode(next)
    setError(null)
    setNotice(null)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setNotice(null)
    if (mode !== 'reset' && password.length < MIN_PASSWORD) {
      setError(`Password must have at least ${MIN_PASSWORD} characters.`)
      return
    }
    setBusy(true)
    try {
      if (mode === 'signIn') {
        await signIn(email, password)
        // Quien acaba de escribir su contraseña es un adulto: no pedir el candado.
        unlockParents()
      } else if (mode === 'signUp') {
        const { needsConfirmation } = await signUp(email, password)
        if (needsConfirmation) {
          setNotice('We sent you an email. Open the link to confirm your account, then sign in.')
          setMode('signIn')
        } else {
          unlockParents()
        }
      } else {
        await sendPasswordReset(email)
        setNotice('If this email has an account, we sent a link to reset the password.')
      }
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const titles: Record<Mode, string> = {
    signIn: 'Welcome back!',
    signUp: 'Create a family account',
    reset: 'Reset your password',
  }

  return (
    <main className={styles.page}>
      <Mascot mood="happy" size={120} />
      <form className={styles.card} onSubmit={submit} noValidate>
        <h1 className={styles.title}>{titles[mode]}</h1>
        <p className={styles.muted}>For parents and guardians. Kids play without an account.</p>

        {mode !== 'reset' && (
          <div className={styles.tabs} role="tablist">
            <button
              type="button"
              role="tab"
              className={styles.tab}
              aria-selected={mode === 'signIn'}
              onClick={() => switchMode('signIn')}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              className={styles.tab}
              aria-selected={mode === 'signUp'}
              onClick={() => switchMode('signUp')}
            >
              Create account
            </button>
          </div>
        )}

        <label className={styles.label} htmlFor="email">
          Email
        </label>
        <input
          id="email"
          className={styles.input}
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {mode !== 'reset' && (
          <>
            <label className={styles.label} htmlFor="password">
              Password
            </label>
            <input
              id="password"
              className={styles.input}
              type="password"
              autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'}
              required
              minLength={MIN_PASSWORD}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {mode === 'signUp' && <p className={styles.muted}>At least {MIN_PASSWORD} characters.</p>}
          </>
        )}

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className={styles.notice} role="status">
            {notice}
          </p>
        )}

        <button type="submit" className={styles.primary} disabled={busy || email.trim() === ''}>
          {busy
            ? 'Please wait…'
            : mode === 'signIn'
              ? 'Sign in'
              : mode === 'signUp'
                ? 'Create account'
                : 'Send link'}
        </button>

        {mode === 'signIn' && (
          <button type="button" className={styles.link} onClick={() => switchMode('reset')}>
            Forgot your password?
          </button>
        )}
        {mode === 'reset' && (
          <button type="button" className={styles.link} onClick={() => switchMode('signIn')}>
            Back to sign in
          </button>
        )}
        <button type="button" className={styles.link} onClick={() => navigate('/')}>
          Back to the app
        </button>
      </form>
    </main>
  )
}
