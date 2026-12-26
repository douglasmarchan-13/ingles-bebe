import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Mascot } from '../../components/Mascot.tsx'
import { BigButton } from '../../components/BigButton.tsx'
import { sfx } from '../../audio/sfx.ts'
import { sayPhrase } from '../../games/speech.ts'
import { useSession } from '../../state/session.ts'
import { BONUS_MINUTES, grantBonus } from '../../progress/playTime.ts'
import { checkAnswer, makeChallenge } from '../../parents/adultGate.ts'
import type { Child } from '../../data/children.ts'
import styles from './TimeUpScreen.module.css'

/**
 * Se acabó el tiempo de hoy: Pip se va a dormir. Un adulto puede dar unos
 * minutos más resolviendo la multiplicación (como en la zona de padres).
 */
export function TimeUpScreen({ child }: { child: Child }) {
  const navigate = useNavigate()
  const clearActiveChild = useSession((s) => s.clearActiveChild)
  const [askingAdult, setAskingAdult] = useState(false)

  useEffect(() => {
    sfx.fanfare()
    void sayPhrase('Great playing today! Pip is sleepy. See you tomorrow!')
  }, [])

  const switchPlayer = () => {
    sfx.tap()
    clearActiveChild()
    navigate('/who')
  }

  return (
    <main className={styles.screen}>
      <div className={styles.night} aria-hidden>
        <span>⭐</span>
        <span>🌙</span>
        <span>⭐</span>
      </div>
      <Mascot mood="sleepy" size={200} />
      <h1 className={styles.title}>Time to rest, {child.nickname}!</h1>
      <p className={styles.text}>See you tomorrow!</p>
      <BigButton color="sky" onPress={switchPlayer} label="Who's playing?">
        👋
      </BigButton>
      {askingAdult ? (
        <AdultBonus childId={child.id} onCancel={() => setAskingAdult(false)} />
      ) : (
        <button type="button" className={styles.grownUps} onClick={() => setAskingAdult(true)}>
          Grown-ups: {BONUS_MINUTES} more minutes
        </button>
      )}
    </main>
  )
}

function AdultBonus({ childId, onCancel }: { childId: string; onCancel: () => void }) {
  const [challenge, setChallenge] = useState(() => makeChallenge())
  const [answer, setAnswer] = useState('')
  const [wrong, setWrong] = useState(false)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (checkAnswer(challenge, answer)) {
      void grantBonus(childId)
      return
    }
    setWrong(true)
    setAnswer('')
    setChallenge(makeChallenge())
  }

  return (
    <form className={styles.gate} onSubmit={submit}>
      <label htmlFor="bonus-answer">
        What is {challenge.a} × {challenge.b}?
      </label>
      <input
        id="bonus-answer"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        autoFocus
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        aria-invalid={wrong}
      />
      <div className={styles.gateActions}>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" disabled={answer.trim() === ''}>
          OK
        </button>
      </div>
    </form>
  )
}
