import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useSession } from '../state/session.ts'
import { checkAnswer, makeChallenge } from './adultGate.ts'
import styles from './parents.module.css'

/**
 * Candado para adultos. Se muestra antes de la zona de padres para que el
 * niño no cambie configuraciones por accidente.
 */
export function AdultGate() {
  const navigate = useNavigate()
  const unlockParents = useSession((s) => s.unlockParents)
  const [challenge, setChallenge] = useState(() => makeChallenge())
  const [answer, setAnswer] = useState('')
  const [wrong, setWrong] = useState(false)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (checkAnswer(challenge, answer)) {
      unlockParents()
      return
    }
    setWrong(true)
    setAnswer('')
    setChallenge(makeChallenge())
  }

  return (
    <main className={styles.page}>
      <form className={styles.card} onSubmit={submit}>
        <h1 className={styles.title}>🔒 Grown-ups only</h1>
        <label className={styles.label} htmlFor="gate-answer">
          What is {challenge.a} × {challenge.b}?
        </label>
        <input
          id="gate-answer"
          className={styles.input}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          autoFocus
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          aria-invalid={wrong}
        />
        {wrong && <p className={styles.error}>Not quite. Try this one.</p>}
        <button type="submit" className={styles.primary} disabled={answer.trim() === ''}>
          Continue
        </button>
        <button type="button" className={styles.link} onClick={() => navigate('/who')}>
          Back to the kids
        </button>
      </form>
    </main>
  )
}
