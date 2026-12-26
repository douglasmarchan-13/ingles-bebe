import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { updatePassword } from '../data/auth.ts'
import { useSession } from '../state/session.ts'
import styles from './parents.module.css'

/** Destino del enlace "reset password" del correo: el adulto elige una clave nueva. */
export function ResetPasswordScreen() {
  const navigate = useNavigate()
  const status = useSession((s) => s.status)
  const unlockParents = useSession((s) => s.unlockParents)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (password.length < 8) {
      setError('Password must have at least 8 characters.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await updatePassword(password)
      unlockParents()
      navigate('/parents', { replace: true })
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  if (status === 'signedOut') {
    return (
      <main className={styles.page}>
        <div className={styles.card}>
          <h1 className={styles.title}>Link expired</h1>
          <p className={styles.muted}>This reset link is no longer valid. Please ask for a new one.</p>
          <button type="button" className={styles.primary} onClick={() => navigate('/parents/login')}>
            Back to sign in
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className={styles.page}>
      <form className={styles.card} onSubmit={submit}>
        <h1 className={styles.title}>Choose a new password</h1>
        <label className={styles.label} htmlFor="new-password">
          New password
        </label>
        <input
          id="new-password"
          className={styles.input}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <button type="submit" className={styles.primary} disabled={busy || status === 'loading'}>
          Save password
        </button>
      </form>
    </main>
  )
}
