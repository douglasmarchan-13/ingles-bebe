import type { WordId } from '../content/types.ts'

/**
 * Resultado de una ronda.
 *  - firstTry: lo logró sin equivocarse.
 *  - scored: cuenta para las estrellas (la presentación y "Say it!" sin
 *    micrófono no cuentan: no se puede "fallar" escuchando).
 */
export interface RoundOutcome {
  words: WordId[]
  firstTry: boolean
  scored: boolean
}

export type Stars = 1 | 2 | 3 | 4 | 5

export const MAX_STARS = 5

/** Mínimo de estrellas para aprobar una lección y abrir la siguiente. */
export const PASS_STARS = 4

export function isPassed(stars: number): boolean {
  return stars >= PASS_STARS
}

/** Terminar la lección da de 1 a 5 estrellas, según lo que salió a la primera. */
export function starsFor(outcomes: RoundOutcome[]): Stars {
  const scored = outcomes.filter((o) => o.scored)
  if (scored.length === 0) return MAX_STARS
  const ratio = scored.filter((o) => o.firstTry).length / scored.length
  if (ratio >= 0.85) return 5
  if (ratio >= 0.7) return 4
  if (ratio >= 0.5) return 3
  if (ratio >= 0.25) return 2
  return 1
}

export interface WordResult {
  correct: number
  wrong: number
}

/** Resume, por palabra, cuántas veces la acertó a la primera y cuántas no. */
export function wordResults(outcomes: RoundOutcome[]): Map<WordId, WordResult> {
  const results = new Map<WordId, WordResult>()
  for (const o of outcomes) {
    if (!o.scored) continue
    for (const w of o.words) {
      const r = results.get(w) ?? { correct: 0, wrong: 0 }
      if (o.firstTry) r.correct++
      else r.wrong++
      results.set(w, r)
    }
  }
  return results
}
