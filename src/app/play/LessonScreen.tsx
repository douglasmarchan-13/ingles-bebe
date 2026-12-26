import { useCallback, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { worlds } from '../../content/index.ts'
import { buildRounds } from '../../engine/rounds.ts'
import { starsFor, wordResults, type RoundOutcome } from '../../engine/scoring.ts'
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

/** Ruta de lección: la clave reinicia todo al pasar a la lección siguiente. */
export function LessonRoute() {
  const { lessonId } = useParams()
  return <LessonScreen key={lessonId} lessonId={lessonId} />
}

/** Una lección: secuencia de minijuegos cortos y celebración al final. */
function LessonScreen({ lessonId }: { lessonId: string | undefined }) {
  const child = useActiveChild()
  const found = findLesson(lessonId)
  const { loaded, statuses, stars: totalBefore } = useChildProgress(child?.id)
  const accessory = useOutfit(child?.id, totalBefore)

  // Las rondas se sortean una vez por visita a la lección.
  const [rounds] = useState<PlayRound[]>(() =>
    found ? buildRounds(found.world, found.lesson).map((round) => ({ world: found.world, round })) : [],
  )
  const [result, setResult] = useState<CelebrationProps | null>(null)

  const complete = useCallback(
    async (outcomes: RoundOutcome[]) => {
      if (!found || !child) return
      const earned = starsFor(outcomes)
      // Recompensas nuevas: se calculan con el progreso de antes de guardar.
      const before = statuses.get(found.lesson.id)
      const prevStars = before?.stars ?? 0
      const totalAfter = totalBefore - prevStars + Math.max(prevStars, earned)
      // Primero se guarda (así la lección siguiente ya está desbloqueada) y luego se celebra.
      await recordLessonResult(child, found.lesson.id, earned, wordResults(outcomes))
      setResult({
        world: found.world,
        lesson: found.lesson,
        stars: earned,
        sticker: before?.state === 'done' ? null : stickerFor(found.world, found.lesson),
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
      done={result && <Celebration {...result} />}
    />
  )
}
