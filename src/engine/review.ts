import type { World, WordId } from '../content/types.ts'
import { shuffle, type Rng } from './random.ts'
import type { Round } from './rounds.ts'

/**
 * Repaso espaciado: con las cajas de Leitner de cada palabra se arma una
 * "lección de repaso" con las palabras que ya tocan (próximo repaso vencido),
 * priorizando las más difíciles (caja más baja).
 */

export interface MasteryRow {
  wordId: WordId
  box: number
  nextReviewAt: string
}

/** Mínimo de palabras vencidas para ofrecer un repaso en el mapa. */
export const MIN_REVIEW_WORDS = 2
export const MAX_REVIEW_WORDS = 5
const SAY_IT_IN_REVIEW = 2

export interface ReviewRound {
  world: World
  round: Round
}

function worldOf(worlds: World[], wordId: WordId): World | undefined {
  return worlds.find((w) => w.words.some((x) => x.id === wordId))
}

/** Palabras vencidas, de la más difícil a la más fácil. */
export function dueWords(mastery: MasteryRow[], now: Date, limit = MAX_REVIEW_WORDS): WordId[] {
  const t = now.getTime()
  return mastery
    .filter((m) => new Date(m.nextReviewAt).getTime() <= t)
    .sort((a, b) => a.box - b.box || a.nextReviewAt.localeCompare(b.nextReviewAt))
    .slice(0, limit)
    .map((m) => m.wordId)
}

/**
 * Rondas del repaso. Cada ronda lleva su mundo, porque el repaso mezcla
 * palabras de varios mundos. Los distractores salen de palabras que el niño
 * ya practicó en ese mismo mundo (nunca algo que no conoce).
 */
export function buildReviewRounds(
  worlds: World[],
  mastery: MasteryRow[],
  now: Date,
  rng: Rng = Math.random,
): ReviewRound[] {
  const practiced = new Set(mastery.map((m) => m.wordId))
  const rounds: ReviewRound[] = []
  const due = dueWords(mastery, now)

  for (const wordId of due) {
    const world = worldOf(worlds, wordId)
    if (!world) continue
    const others = shuffle(
      world.words.filter((w) => w.id !== wordId && practiced.has(w.id)).map((w) => w.id),
      rng,
    ).slice(0, 2)
    if (others.length === 0) continue // sin con qué comparar: se repasa en "Say it!"
    rounds.push({
      world,
      round: { kind: 'listen-tap', target: wordId, options: shuffle([wordId, ...others], rng) },
    })
  }

  for (const wordId of due.slice(0, SAY_IT_IN_REVIEW)) {
    const world = worldOf(worlds, wordId)
    if (world) rounds.push({ world, round: { kind: 'say-it', word: wordId } })
  }
  return rounds
}

export function hasReview(mastery: MasteryRow[], now: Date): boolean {
  return dueWords(mastery, now).length >= MIN_REVIEW_WORDS
}
