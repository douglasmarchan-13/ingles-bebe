import { useCallback, useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { Mascot } from '../../components/Mascot.tsx'
import { BigButton } from '../../components/BigButton.tsx'
import { Confetti } from '../../components/Confetti.tsx'
import { worlds } from '../../content/index.ts'
import { buildReviewRounds } from '../../engine/review.ts'
import { wordResults, type RoundOutcome } from '../../engine/scoring.ts'
import { getWordMastery, recordReviewResult } from '../../progress/progressRepo.ts'
import { flushOutbox } from '../../progress/sync.ts'
import { sfx } from '../../audio/sfx.ts'
import { sayPhrase } from '../../games/speech.ts'
import { useOutfit } from '../../rewards/rewards.ts'
import { useActiveChild } from '../../state/session.ts'
import { useChildProgress } from './useChildProgress.ts'
import { RoundPlayer, type PlayRound } from './RoundPlayer.tsx'
import styles from './LessonScreen.module.css'

/** Color del repaso (no pertenece a ningún mundo). */
const REVIEW_COLOR = 'var(--brand-grape)'

/**
 * "Practice time": repaso de las palabras que tocan según la repetición
 * espaciada, mezclando mundos. Solo actualiza el dominio de las palabras.
 */
export function ReviewScreen() {
  const child = useActiveChild()
  const { stars } = useChildProgress(child?.id)
  const accessory = useOutfit(child?.id, stars)
  const childId = child?.id
  // Las rondas se arman una sola vez al abrir el repaso (no cambian mientras se juega).
  const [rounds, setRounds] = useState<PlayRound[] | null>(null)
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!childId) return
    let alive = true
    void getWordMastery(childId).then((mastery) => {
      if (alive) setRounds(buildReviewRounds(worlds, mastery, new Date()))
    })
    return () => {
      alive = false
    }
  }, [childId])

  const complete = useCallback(
    async (outcomes: RoundOutcome[]) => {
      if (!child) return
      await recordReviewResult(child, wordResults(outcomes))
      setDone(true)
      void flushOutbox()
    },
    [child],
  )

  if (!child) return null
  if (rounds === null) return null
  if (rounds.length === 0) return <Navigate to="/play" replace />

  return (
    <RoundPlayer
      rounds={rounds}
      color={REVIEW_COLOR}
      onComplete={complete}
      accessory={accessory}
      done={done ? <ReviewDone accessory={accessory} /> : null}
    />
  )
}

function ReviewDone({ accessory }: { accessory: ReturnType<typeof useOutfit> }) {
  const navigate = useNavigate()
  useEffect(() => {
    sfx.fanfare()
    void sayPhrase('Great practice!')
  }, [])
  return (
    <section className={styles.celebration}>
      <Mascot mood="cheer" size={180} accessory={accessory} />
      <h1 className={styles.title}>Great practice!</h1>
      <div className={styles.actions}>
        <BigButton
          color="grass"
          size="lg"
          onPress={() => navigate('/play', { replace: true })}
          label="Back to the map"
        >
          🗺️
        </BigButton>
      </div>
      <Confetti burst={1} pieces={40} />
    </section>
  )
}
