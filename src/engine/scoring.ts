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

export type Stars = 1 | 2 | 3

/** Terminar la lección siempre da al menos 1 estrella. */
export function starsFor(outcomes: RoundOutcome[]): Stars {
  const scored = outcomes.filter((o) => o.scored)
  if (scored.length === 0) return 3
  const ratio = scored.filter((o) => o.firstTry).length / scored.length
  if (ratio >= 0.85) return 3
  if (ratio >= 0.5) return 2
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
