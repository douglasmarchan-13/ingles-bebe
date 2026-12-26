import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { Mascot } from '../components/Mascot.tsx'
import { createFamily } from '../data/family.ts'
import { signOut } from '../data/auth.ts'
import { useSession } from '../state/session.ts'
import styles from './parents.module.css'

/** Crea la familia (tenant) y registra el consentimiento parental. */
export function FamilySetupScreen() {
  const navigate = useNavigate()
  const status = useSession((s) => s.status)
  const refresh = useSession((s) => s.refresh)
  const unlockParents = useSession((s) => s.unlockParents)
  const [name, setName] = useState('My family')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (status === 'loading') return null
  if (status === 'signedOut') return <Navigate to="/parents/login" replace />
  if (status === 'ready') return <Navigate to="/parents" replace />

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!consent) return
    setBusy(true)
    setError(null)
    try {
      await createFamily(name)
      await refresh()
      unlockParents()
      navigate('/parents/children/new', { replace: true })
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  const nameOk = name.trim().length >= 1 && name.trim().length <= 60

  return (
    <main className={styles.page}>
      <Mascot mood="cheer" size={120} />
      <form className={styles.card} onSubmit={submit}>
        <h1 className={styles.title}>Set up your family</h1>
        <p className={styles.muted}>
          You will add your kids next. We only ask for a nickname and an animal picture for each child.
        </p>

        <label className={styles.label} htmlFor="family-name">
          Family name
        </label>
        <input
          id="family-name"
          className={styles.input}
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label className={styles.check}>
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>
            I am the parent or legal guardian of the children who will use this app, and I agree to the{' '}
            <Link to="/privacy">Privacy Policy</Link>.
          </span>
        </label>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <button type="submit" className={styles.primary} disabled={!consent || !nameOk || busy}>
          {busy ? 'Please wait…' : 'Continue'}
        </button>
        <button type="button" className={styles.link} onClick={() => void signOut()}>
          Sign out
        </button>
      </form>
    </main>
  )
}
