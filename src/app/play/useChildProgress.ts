import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { worlds } from '../../content/index.ts'
import { getLessonProgress, getWordMastery, starsMap } from '../../progress/progressRepo.ts'
import { lessonStatuses, nextLessonId, totalStars, type LessonStatus } from '../../engine/unlocks.ts'
import { hasReview } from '../../engine/review.ts'

export interface ChildProgress {
  loaded: boolean
  statuses: Map<string, LessonStatus>
  nextLesson: string | null
  stars: number
  /** Hay palabras vencidas suficientes para ofrecer un repaso. */
  reviewReady: boolean
}

/** Progreso del niño, reactivo: se actualiza solo cuando cambia la BD local. */
export function useChildProgress(childId: string | undefined): ChildProgress {
  const data = useLiveQuery(async () => {
    if (!childId) return { progress: [], reviewReady: false }
    const [progress, mastery] = await Promise.all([getLessonProgress(childId), getWordMastery(childId)])
    return { progress, reviewReady: hasReview(mastery, new Date()) }
  }, [childId])

  return useMemo(() => {
    const stars = starsMap(data?.progress ?? [])
    const statuses = lessonStatuses(worlds, stars)
    return {
      loaded: data !== undefined,
      statuses,
      nextLesson: nextLessonId(worlds, statuses),
      stars: totalStars(stars),
      reviewReady: data?.reviewReady ?? false,
    }
  }, [data])
}
