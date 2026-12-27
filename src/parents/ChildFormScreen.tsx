import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Avatar } from '../components/Avatar.tsx'
import { PicturePad } from '../components/PicturePad.tsx'
import { createChild, deleteChild, setPicturePassword, updateChild } from '../data/children.ts'
import {
  AVATARS,
  birthYearOptions,
  DAILY_LIMITS,
  NICKNAME_MAX,
  validateNickname,
} from '../profiles/catalog.ts'
import { useSession } from '../state/session.ts'
import styles from './parents.module.css'

/** Crear (/parents/children/new) o editar (/parents/children/:id) un perfil. */
export function ChildFormScreen() {
  const { childId } = useParams()
  const navigate = useNavigate()
  const family = useSession((s) => s.family)
  const refresh = useSession((s) => s.refresh)
  const existing = useSession((s) => s.children.find((c) => c.id === childId))
  const isNew = childId === undefined

  const [nickname, setNickname] = useState(existing?.nickname ?? '')
  const [avatar, setAvatar] = useState<string>(existing?.avatar ?? 'fox')
  const [birthYear, setBirthYear] = useState<number | null>(existing?.birthYear ?? null)
  const [dailyLimit, setDailyLimit] = useState<number | null>(existing?.dailyLimitMinutes ?? null)
  const [touched, setTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!family) return null
  if (!isNew && !existing) return <Navigate to="/parents" replace />

  const nicknameError = validateNickname(nickname)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (nicknameError) return
    setBusy(true)
    setError(null)
    try {
      const input = { nickname, avatar, birthYear, dailyLimitMinutes: dailyLimit }
      if (isNew) await createChild(family.id, input)
      else await updateChild(existing!.id, input)
      await refresh()
      navigate('/parents', { replace: true })
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  const remove = async () => {
    if (
      !existing ||
      !window.confirm(`Delete ${existing.nickname}'s profile and all their progress? This cannot be undone.`)
    )
      return
    setBusy(true)
    try {
      await deleteChild(existing.id)
      await refresh()
      navigate('/parents', { replace: true })
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{isNew ? 'Add a child' : `Edit ${existing!.nickname}`}</h1>
        <button type="button" className={styles.secondary} onClick={() => navigate('/parents')}>
          Cancel
        </button>
      </header>

      <form className={styles.card} onSubmit={submit} noValidate>
        <label className={styles.label} htmlFor="nickname">
          Nickname
        </label>
        <input
          id="nickname"
          className={styles.input}
          maxLength={NICKNAME_MAX}
          autoComplete="off"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          onBlur={() => setTouched(true)}
          aria-invalid={touched && Boolean(nicknameError)}
          aria-describedby="nickname-help"
        />
        <p id="nickname-help" className={touched && nicknameError ? styles.error : styles.muted}>
          {touched && nicknameError ? nicknameError : 'A first name or nickname. No last names, please.'}
        </p>

        <span className={styles.label} id="avatar-label">
          Picture
        </span>
        <div className={styles.avatarGrid} role="radiogroup" aria-labelledby="avatar-label">
          {AVATARS.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={avatar === id}
              aria-label={id}
              className={styles.avatarOption}
              onClick={() => setAvatar(id)}
            >
              <Avatar avatar={id} size={64} />
            </button>
          ))}
        </div>

        <label className={styles.label} htmlFor="birth-year">
          Year of birth (optional)
        </label>
        <select
          id="birth-year"
          className={styles.select}
          value={birthYear ?? ''}
          onChange={(e) => setBirthYear(e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">Prefer not to say</option>
          {birthYearOptions().map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <p className={styles.muted}>Helps us suggest the right level.</p>

        <label className={styles.label} htmlFor="daily-limit">
          Daily play time
        </label>
        <select
          id="daily-limit"
          className={styles.select}
          value={dailyLimit ?? ''}
          onChange={(e) => setDailyLimit(e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">No limit</option>
          {DAILY_LIMITS.map((m) => (
            <option key={m} value={m}>
              {m} minutes
            </option>
          ))}
        </select>
        <p className={styles.muted}>When time is up, Pip says good night and play stops until tomorrow.</p>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <button type="submit" className={styles.primary} disabled={busy}>
          {busy ? 'Saving…' : isNew ? 'Add child' : 'Save'}
        </button>
      </form>

      {!isNew && existing && (
        <>
          <PicturePasswordSection
            childId={existing.id}
            enabled={existing.hasPicturePassword}
            onChanged={refresh}
          />
          <section className={styles.card}>
            <button type="button" className={styles.danger} onClick={remove} disabled={busy}>
              Delete this profile
            </button>
          </section>
        </>
      )}
    </main>
  )
}

type PadStep = 'idle' | 'first' | 'confirm'

function PicturePasswordSection({
  childId,
  enabled,
  onChanged,
}: {
  childId: string
  enabled: boolean
  onChanged: () => Promise<void>
}) {
  const [step, setStep] = useState<PadStep>('idle')
  const [first, setFirst] = useState<string[]>([])
  const [resetKey, setResetKey] = useState(0)
  const [message, setMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const save = async (sequence: string[] | null) => {
    setBusy(true)
    try {
      await setPicturePassword(childId, sequence)
      await onChanged()
      setMessage(sequence ? 'Picture password saved. Show it to your child!' : 'Picture password removed.')
      setStep('idle')
    } catch (e) {
      setMessage((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const onComplete = (sequence: string[]) => {
    if (step === 'first') {
      setFirst(sequence)
      setStep('confirm')
      setResetKey((k) => k + 1)
      return
    }
    if (sequence.join() === first.join()) {
      void save(sequence)
    } else {
      setMessage('They did not match. Start again.')
      setStep('first')
      setResetKey((k) => k + 1)
    }
  }

  return (
    <section className={styles.card} aria-labelledby="pp-title">
      <h2 id="pp-title" className={styles.subtitle}>
        Picture password {enabled ? '🔐' : ''}
      </h2>
      <p className={styles.muted}>
        Optional. Your child taps 3 pictures to open their profile, so brothers and sisters don&apos;t play in
        each other&apos;s profile.
      </p>

      {step === 'idle' ? (
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.secondary}
            onClick={() => {
              setMessage(null)
              setStep('first')
              setResetKey((k) => k + 1)
            }}
          >
            {enabled ? 'Change' : 'Set picture password'}
          </button>
          {enabled && (
            <button type="button" className={styles.danger} onClick={() => void save(null)} disabled={busy}>
              Remove
            </button>
          )}
        </div>
      ) : (
        <>
          <p className={styles.label}>
            {step === 'first' ? 'Tap 3 pictures.' : 'Tap the same 3 pictures again.'}
          </p>
          <PicturePad onComplete={onComplete} disabled={busy} resetKey={resetKey} />
          <button type="button" className={styles.link} onClick={() => setStep('idle')}>
            Cancel
          </button>
        </>
      )}
      {message && (
        <p className={styles.notice} role="status">
          {message}
        </p>
      )}
    </section>
  )
}
