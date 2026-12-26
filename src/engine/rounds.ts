import type { Lesson, World, WordId } from '../content/types.ts'
import { shuffle, type Rng } from './random.ts'

/**
 * Una lección se convierte en una secuencia de "rondas": cada ronda es una
 * pantalla corta de minijuego. Mantenerlas cortas mantiene la atención.
 */
export type Round =
  | { kind: 'intro'; word: WordId }
  | { kind: 'listen-tap'; target: WordId; options: WordId[] }
  | { kind: 'pop-balloons'; target: WordId; balloons: WordId[] }
  | { kind: 'memory'; cards: WordId[] }
  | { kind: 'say-it'; word: WordId }
  | { kind: 'drag-drop'; target: WordId; items: WordId[] }
  | { kind: 'count'; target: WordId }
  | { kind: 'animal-sound'; target: WordId; options: WordId[] }

const BALLOONS_PER_ROUND = 8
const TARGET_BALLOONS = 3
const DRAG_ITEMS = 3

/** Palabras que el niño ya conoce al llegar a esta lección (incluidas las nuevas). */
export function knownWords(world: World, lesson: Lesson): WordId[] {
  const known: WordId[] = []
  for (const l of world.lessons) {
    for (const id of l.newWords) if (!known.includes(id)) known.push(id)
    if (l.id === lesson.id) break
  }
  return known
}

/** Distractores: solo palabras ya enseñadas, para no confundir con algo nuevo. */
function distractors(target: WordId, known: WordId[], count: number, rng: Rng): WordId[] {
  return shuffle(
    known.filter((w) => w !== target),
    rng,
  ).slice(0, count)
}

export function buildRounds(world: World, lesson: Lesson, rng: Rng = Math.random): Round[] {
  const known = knownWords(world, lesson)
  const rounds: Round[] = []

  for (const activity of lesson.activities) {
    switch (activity.type) {
      case 'intro':
        for (const word of activity.words) rounds.push({ kind: 'intro', word })
        break

      case 'listen-tap':
        for (const target of activity.targets) {
          const others = distractors(target, known, activity.choices - 1, rng)
          rounds.push({ kind: 'listen-tap', target, options: shuffle([target, ...others], rng) })
        }
        break

      case 'pop-balloons':
        for (const target of activity.targets) {
          // Distractores repartidos en ciclo para que haya variedad de colores.
          const pool = shuffle(
            known.filter((w) => w !== target),
            rng,
          )
          const fill = Array.from({ length: BALLOONS_PER_ROUND - TARGET_BALLOONS }, (_, i) =>
            pool.length ? pool[i % pool.length] : target,
          )
          const balloons = shuffle([...Array<WordId>(TARGET_BALLOONS).fill(target), ...fill], rng)
          rounds.push({ kind: 'pop-balloons', target, balloons })
        }
        break

      case 'memory':
        rounds.push({ kind: 'memory', cards: shuffle([...activity.pairs, ...activity.pairs], rng) })
        break

      case 'say-it':
        for (const word of activity.words) rounds.push({ kind: 'say-it', word })
        break

      case 'drag-drop':
        for (const target of activity.targets) {
          const others = distractors(target, known, DRAG_ITEMS - 1, rng)
          rounds.push({ kind: 'drag-drop', target, items: shuffle([target, ...others], rng) })
        }
        break

      case 'count':
        for (const target of activity.targets) rounds.push({ kind: 'count', target })
        break

      case 'animal-sound':
        for (const target of activity.targets) {
          const others = distractors(target, known, activity.choices - 1, rng)
          rounds.push({ kind: 'animal-sound', target, options: shuffle([target, ...others], rng) })
        }
        break
    }
  }
  return rounds
}

/** Palabras que practica una ronda (para la repetición espaciada). */
export function roundWords(round: Round): WordId[] {
  switch (round.kind) {
    case 'intro':
    case 'say-it':
      return [round.word]
    case 'listen-tap':
    case 'pop-balloons':
    case 'drag-drop':
    case 'count':
    case 'animal-sound':
      return [round.target]
    case 'memory':
      return [...new Set(round.cards)]
  }
}
