import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { worlds } from '../../content/index.ts'
import { getLessonProgress, starsMap } from '../../progress/progressRepo.ts'
import { lessonStatuses, nextLessonId, totalStars, type LessonStatus } from '../../engine/unlocks.ts'

export interface ChildProgress {
  loaded: boolean
  statuses: Map<string, LessonStatus>
  nextLesson: string | null
  stars: number
}

/** Progreso del niño, reactivo: se actualiza solo cuando cambia la BD local. */
export function useChildProgress(childId: string | undefined): ChildProgress {
  const progress = useLiveQuery(() => (childId ? getLessonProgress(childId) : []), [childId])
  return useMemo(() => {
    const stars = starsMap(progress ?? [])
    const statuses = lessonStatuses(worlds, stars)
    return {
      loaded: progress !== undefined,
      statuses,
      nextLesson: nextLessonId(worlds, statuses),
      stars: totalStars(stars),
    }
  }, [progress])
}
