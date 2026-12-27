import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Avatar } from '../components/Avatar.tsx'
import { deleteAccount, signOut } from '../data/auth.ts'
import { useSession } from '../state/session.ts'
import styles from './parents.module.css'

const MAX_CHILDREN = 10

function ageLabel(birthYear: number | null): string | null {
  if (!birthYear) return null
  const age = new Date().getFullYear() - birthYear
  return `about ${age} years old`
}

/** Zona de padres: perfiles, cuenta y borrado de datos. */
export function ParentDashboard() {
  const navigate = useNavigate()
  const family = useSession((s) => s.family)
  const children = useSession((s) => s.children)
  const email = useSession((s) => s.userEmail)
  const lockParents = useSession((s) => s.lockParents)
  const [confirmDelete, setConfirmDelete] = useState('')
  const [showDelete, setShowDelete] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!family) return null
  const isOwner = family.role === 'owner'

  const backToKids = () => {
    lockParents()
    navigate('/who')
  }

  const removeAccount = async () => {
    setBusy(true)
    setError(null)
    try {
      await deleteAccount()
      navigate('/', { replace: true })
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{family.name}</h1>
        <button type="button" className={styles.secondary} onClick={backToKids}>
          🧒 Kids mode
        </button>
      </header>

      <section className={styles.card} aria-labelledby="kids-title">
        <h2 id="kids-title" className={styles.subtitle}>
          Players
        </h2>
        {children.length === 0 && <p className={styles.muted}>No players yet. Add your first child.</p>}
        <ul className={styles.list}>
          {children.map((child) => (
            <li key={child.id} className={styles.row}>
              <Avatar avatar={child.avatar} size={56} />
              <div className={styles.rowMain}>
                <strong>{child.nickname}</strong>
                <span className={styles.muted}>
                  {[
                    ageLabel(child.birthYear),
                    child.dailyLimitMinutes && `⏱ ${child.dailyLimitMinutes} min a day`,
                    child.hasPicturePassword && '🔐 picture password',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>
              <div className={styles.rowActions}>
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => navigate(`/parents/children/${child.id}/report`)}
                >
                  Progress
                </button>
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => navigate(`/parents/children/${child.id}`)}
                >
                  Edit
                </button>
              </div>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className={styles.primary}
          onClick={() => navigate('/parents/children/new')}
          disabled={children.length >= MAX_CHILDREN}
        >
          ➕ Add a child
        </button>
        {children.length >= MAX_CHILDREN && (
          <p className={styles.muted}>A family can have up to {MAX_CHILDREN} players.</p>
        )}
      </section>

      <section className={styles.card} aria-labelledby="account-title">
        <h2 id="account-title" className={styles.subtitle}>
          Account
        </h2>
        <p className={styles.muted}>Signed in as {email}</p>
        <div className={styles.actions}>
          <button type="button" className={styles.secondary} onClick={() => navigate('/privacy')}>
            Privacy Policy
          </button>
          <button type="button" className={styles.secondary} onClick={() => void signOut()}>
            Sign out
          </button>
        </div>
      </section>

      <section className={styles.card} aria-labelledby="danger-title">
        <h2 id="danger-title" className={styles.subtitle}>
          Delete account
        </h2>
        <p className={styles.muted}>
          {isOwner
            ? 'This permanently deletes your account (email and password), your family, every child profile and all their progress, on every phone. It cannot be undone.'
            : 'This permanently deletes your account (email and password). The family and its profiles stay with the family owner.'}
        </p>
        {!showDelete ? (
          <button type="button" className={styles.danger} onClick={() => setShowDelete(true)}>
            Delete everything…
          </button>
        ) : (
          <>
            <label className={styles.label} htmlFor="confirm-delete">
              Type DELETE to confirm
            </label>
            <input
              id="confirm-delete"
              className={styles.input}
              autoComplete="off"
              value={confirmDelete}
              onChange={(e) => setConfirmDelete(e.target.value)}
            />
            <div className={styles.actions}>
              <button type="button" className={styles.secondary} onClick={() => setShowDelete(false)}>
                Cancel
              </button>
              <button
                type="button"
                className={styles.danger}
                disabled={confirmDelete !== 'DELETE' || busy}
                onClick={removeAccount}
              >
                Delete forever
              </button>
            </div>
          </>
        )}
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
      </section>
    </main>
  )
}
