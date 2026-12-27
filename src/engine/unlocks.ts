import type { World } from '../content/types.ts'
import { isPassed } from './scoring.ts'

export type LessonState = 'locked' | 'open' | 'done'

export interface LessonStatus {
  state: LessonState
  stars: number
}

/** Mejores estrellas por lección (0 o ausente = no jugada). */
export type StarsByLesson = ReadonlyMap<string, number>

/**
 * Reglas de avance:
 *  - La primera lección del primer mundo siempre está abierta.
 *  - Una lección se abre al aprobar la anterior del mismo mundo (4 estrellas o más).
 *  - Con 3 estrellas o menos la lección sigue abierta ('open') y hay que repetirla.
 *  - Un mundo se abre al vencer al jefe (última lección) del mundo anterior.
 */
export function lessonStatuses(worlds: World[], stars: StarsByLesson): Map<string, LessonStatus> {
  const result = new Map<string, LessonStatus>()
  let previousDone = true // la "lección anterior" a la primera de todas

  for (const world of worlds) {
    for (const lesson of world.lessons) {
      const best = stars.get(lesson.id) ?? 0
      const state: LessonState = isPassed(best) ? 'done' : previousDone ? 'open' : 'locked'
      result.set(lesson.id, { state, stars: best })
      previousDone = isPassed(best)
    }
  }
  return result
}

/** La próxima lección a jugar (la primera abierta sin aprobar), o null si terminó todo. */
export function nextLessonId(worlds: World[], statuses: Map<string, LessonStatus>): string | null {
  for (const world of worlds) {
    for (const lesson of world.lessons) {
      if (statuses.get(lesson.id)?.state === 'open') return lesson.id
    }
  }
  return null
}

export function isWorldUnlocked(world: World, statuses: Map<string, LessonStatus>): boolean {
  const first = world.lessons[0]
  return first !== undefined && statuses.get(first.id)?.state !== 'locked'
}

export function totalStars(stars: StarsByLesson): number {
  let total = 0
  for (const s of stars.values()) total += s
  return total
}
