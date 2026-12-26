import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { motion } from 'motion/react'
import { Mascot, type MascotMood } from '../../components/Mascot.tsx'
import { Confetti } from '../../components/Confetti.tsx'
import { worlds } from '../../content/index.ts'
import { buildRounds, roundWords, type Round } from '../../engine/rounds.ts'
import { starsFor, wordResults, type RoundOutcome, type Stars } from '../../engine/scoring.ts'
import { recordLessonResult } from '../../progress/progressRepo.ts'
import { flushOutbox } from '../../progress/sync.ts'
import { stopSpeaking } from '../../audio/voice.ts'
import { useActiveChild } from '../../state/session.ts'
import { LessonStageContext, type LessonStage } from '../../games/useCelebrate.ts'
import type { GameResult } from '../../games/types.ts'
import type { World } from '../../content/types.ts'
import { IntroGame } from '../../games/IntroGame.tsx'
import { ListenTapGame } from '../../games/ListenTapGame.tsx'
import { PopBalloonsGame } from '../../games/PopBalloonsGame.tsx'
import { MemoryGame } from '../../games/MemoryGame.tsx'
import { SayItGame } from '../../games/SayItGame.tsx'
import { useChildProgress } from './useChildProgress.ts'
import { Celebration } from './Celebration.tsx'
import styles from './LessonScreen.module.css'

function findLesson(lessonId: string | undefined) {
  for (const world of worlds) {
    const lesson = world.lessons.find((l) => l.id === lessonId)
    if (lesson) return { world, lesson }
  }
  return null
}

function GameFor({
  world,
  round,
  onFinish,
}: {
  world: World
  round: Round
  onFinish: (r: GameResult) => void
}) {
  switch (round.kind) {
    case 'intro':
      return <IntroGame world={world} round={round} onFinish={onFinish} />
    case 'listen-tap':
      return <ListenTapGame world={world} round={round} onFinish={onFinish} />
    case 'pop-balloons':
      return <PopBalloonsGame world={world} round={round} onFinish={onFinish} />
    case 'memory':
      return <MemoryGame world={world} round={round} onFinish={onFinish} />
    case 'say-it':
      return <SayItGame world={world} round={round} onFinish={onFinish} />
  }
}

/** Ruta de lección: la clave reinicia todo al pasar a la lección siguiente. */
export function LessonRoute() {
  const { lessonId } = useParams()
  return <LessonScreen key={lessonId} lessonId={lessonId} />
}

/** Una lección: secuencia de minijuegos cortos y celebración al final. */
function LessonScreen({ lessonId }: { lessonId: string | undefined }) {
  const navigate = useNavigate()
  const child = useActiveChild()
  const found = findLesson(lessonId)
  const { loaded, statuses } = useChildProgress(child?.id)

  // Las rondas se sortean una vez por visita a la lección.
  const [rounds] = useState(() => (found ? buildRounds(found.world, found.lesson) : []))
  const [index, setIndex] = useState(0)
  const [stars, setStars] = useState<Stars | null>(null)
  const outcomes = useRef<RoundOutcome[]>([])

  const [pip, setPip] = useState<MascotMood>('happy')
  const [burst, setBurst] = useState(0)
  const stage = useMemo<LessonStage>(() => ({ setPip, confetti: () => setBurst((b) => b + 1) }), [])

  useEffect(() => () => stopSpeaking(), [])

  const finishRound = useCallback(
    (result: GameResult) => {
      if (!found || !child) return
      outcomes.current.push({ words: roundWords(rounds[index]), ...result })
      if (index + 1 < rounds.length) {
        setIndex(index + 1)
        return
      }
      const earned = starsFor(outcomes.current)
      // Primero se guarda (así la lección siguiente ya está desbloqueada) y luego se celebra.
      void recordLessonResult(child, found.lesson.id, earned, wordResults(outcomes.current)).then(() => {
        setStars(earned)
        void flushOutbox()
      })
    },
    [found, child, rounds, index],
  )

  if (!found) return <Navigate to="/play" replace />
  if (!child || !loaded) return null
  if (statuses.get(found.lesson.id)?.state === 'locked' && stars === null) {
    return <Navigate to="/play" replace />
  }

  const { world, lesson } = found
  const progress = stars !== null ? 1 : index / rounds.length

  return (
    <LessonStageContext.Provider value={stage}>
      <main className={styles.screen} style={{ '--world': world.color } as CSSProperties}>
        <header className={styles.header}>
          <button
            type="button"
            className={styles.close}
            onClick={() => navigate('/play')}
            aria-label="Back to the map"
          >
            ✕
          </button>
          <div
            className={styles.progress}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
          >
            <motion.div className={styles.progressFill} animate={{ width: `${progress * 100}%` }} />
          </div>
        </header>

        {stars === null ? (
          <GameFor key={index} world={world} round={rounds[index]} onFinish={finishRound} />
        ) : (
          <Celebration world={world} lesson={lesson} stars={stars} />
        )}

        {stars === null && (
          <div className={styles.pip} aria-hidden>
            <Mascot mood={pip} size={96} />
          </div>
        )}
        <Confetti burst={burst} />
      </main>
    </LessonStageContext.Provider>
  )
}
