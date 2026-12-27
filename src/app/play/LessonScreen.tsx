import { useCallback, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { worlds } from '../../content/index.ts'
import { buildRounds } from '../../engine/rounds.ts'
import { isPassed, starsFor, wordResults, type RoundOutcome } from '../../engine/scoring.ts'
import { recordLessonResult } from '../../progress/progressRepo.ts'
import { flushOutbox } from '../../progress/sync.ts'
import { useActiveChild } from '../../state/session.ts'
import { newAccessories, stickerFor, useOutfit } from '../../rewards/rewards.ts'
import { useChildProgress } from './useChildProgress.ts'
import { Celebration, type CelebrationProps } from './Celebration.tsx'
import { RoundPlayer, type PlayRound } from './RoundPlayer.tsx'

function findLesson(lessonId: string | undefined) {
  for (const world of worlds) {
    const lesson = world.lessons.find((l) => l.id === lessonId)
    if (lesson) return { world, lesson }
  }
  return null
}

/** Ruta de lección: la clave reinicia todo al pasar a otra lección o al repetirla. */
export function LessonRoute() {
  const { lessonId } = useParams()
  const [attempt, setAttempt] = useState(0)
  return (
    <LessonScreen
      key={`${lessonId}:${attempt}`}
      lessonId={lessonId}
      onRetry={() => setAttempt((a) => a + 1)}
    />
  )
}

/** Una lección: secuencia de minijuegos cortos y celebración al final. */
function LessonScreen({ lessonId, onRetry }: { lessonId: string | undefined; onRetry: () => void }) {
  const child = useActiveChild()
  const found = findLesson(lessonId)
  const { loaded, statuses, stars: totalBefore } = useChildProgress(child?.id)
  const accessory = useOutfit(child?.id, totalBefore)

  // Las rondas se sortean una vez por visita a la lección.
  const [rounds] = useState<PlayRound[]>(() =>
    found ? buildRounds(found.world, found.lesson).map((round) => ({ world: found.world, round })) : [],
  )
  const [result, setResult] = useState<Omit<CelebrationProps, 'onRetry'> | null>(null)

  const complete = useCallback(
    async (outcomes: RoundOutcome[]) => {
      if (!found || !child) return
      const earned = starsFor(outcomes)
      // Recompensas nuevas: se calculan con el progreso de antes de guardar.
      const before = statuses.get(found.lesson.id)
      const prevStars = before?.stars ?? 0
      const best = Math.max(prevStars, earned)
      const totalAfter = totalBefore - prevStars + best
      // Primero se guarda (así la lección siguiente ya está desbloqueada) y luego se celebra.
      await recordLessonResult(child, found.lesson.id, earned, wordResults(outcomes))
      setResult({
        world: found.world,
        lesson: found.lesson,
        stars: earned,
        // Cuenta la mejor marca: repetir una lección ya aprobada no la vuelve a cerrar.
        passed: isPassed(best),
        sticker: isPassed(best) && !isPassed(prevStars) ? stickerFor(found.world, found.lesson) : null,
        accessories: newAccessories(totalBefore, totalAfter),
        accessory,
      })
      void flushOutbox()
    },
    [found, child, statuses, totalBefore, accessory],
  )

  if (!found) return <Navigate to="/play" replace />
  if (!child || !loaded) return null
  if (statuses.get(found.lesson.id)?.state === 'locked' && result === null) {
    return <Navigate to="/play" replace />
  }

  return (
    <RoundPlayer
      rounds={rounds}
      color={found.world.color}
      onComplete={complete}
      accessory={accessory}
      done={result && <Celebration {...result} onRetry={onRetry} />}
    />
  )
}
