/**
 * Repetición espaciada con cajas de Leitner (0 = nueva … 5 = dominada).
 * Acertar sube una caja y aleja el próximo repaso; fallar baja una caja
 * (versión amable para niños: no vuelve a cero de golpe).
 */

export const MAX_BOX = 5
/** Días hasta el próximo repaso según la caja. */
export const INTERVAL_DAYS = [0, 1, 2, 4, 7, 14] as const

export interface Mastery {
  box: number
  correctCount: number
  wrongCount: number
  nextReviewAt: string
}

const DAY_MS = 24 * 60 * 60 * 1000

export function applyResult(prev: Mastery | undefined, correct: boolean, now: Date): Mastery {
  const box = prev?.box ?? 0
  const nextBox = correct ? Math.min(MAX_BOX, box + 1) : Math.max(0, box - 1)
  return {
    box: nextBox,
    correctCount: (prev?.correctCount ?? 0) + (correct ? 1 : 0),
    wrongCount: (prev?.wrongCount ?? 0) + (correct ? 0 : 1),
    nextReviewAt: new Date(now.getTime() + INTERVAL_DAYS[nextBox] * DAY_MS).toISOString(),
  }
}
