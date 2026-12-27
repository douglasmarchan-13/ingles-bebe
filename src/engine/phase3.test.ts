import { describe, expect, it } from 'vitest'
import { animalsWorld } from '../content/worlds/animals.ts'
import { numbersWorld } from '../content/worlds/numbers.ts'
import { shapesWorld } from '../content/worlds/shapes.ts'
import { colorsWorld } from '../content/worlds/colors.ts'
import { buildRounds, knownWords, roundWords } from './rounds.ts'
import { seeded } from './random.ts'
import { buildReviewRounds, dueWords, hasReview, MAX_REVIEW_WORDS, type MasteryRow } from './review.ts'
import { allStickers, newAccessories, stickerFor, unlockedAccessories } from '../rewards/rewards.ts'

describe('rondas nuevas', () => {
  it('drag-drop y animal-sound solo usan palabras conocidas e incluyen el objetivo', () => {
    for (const world of [animalsWorld, shapesWorld, numbersWorld]) {
      for (const lesson of world.lessons) {
        const known = knownWords(world, lesson)
        for (const seed of [1, 2, 3]) {
          for (const round of buildRounds(world, lesson, seeded(seed))) {
            if (round.kind === 'drag-drop') {
              expect(round.items).toContain(round.target)
              round.items.forEach((i) => expect(known).toContain(i))
              expect(new Set(round.items).size).toBe(round.items.length)
            }
            if (round.kind === 'animal-sound') {
              expect(round.options).toContain(round.target)
              round.options.forEach((o) => expect(known).toContain(o))
            }
          }
        }
      }
    }
  })

  it('count pide un número que tiene valor', () => {
    const rounds = numbersWorld.lessons.flatMap((l) => buildRounds(numbersWorld, l, seeded(4)))
    const counts = rounds.filter((r) => r.kind === 'count')
    expect(counts.length).toBeGreaterThan(0)
    for (const r of counts) {
      const word = numbersWorld.words.find((w) => w.id === r.target)
      expect(word?.value).toBeGreaterThan(0)
      expect(roundWords(r)).toEqual([r.target])
    }
  })
})

describe('repaso espaciado', () => {
  const now = new Date('2026-12-26T12:00:00Z')
  const past = '2026-12-20T00:00:00Z'
  const future = '2027-01-10T00:00:00Z'
  const row = (wordId: string, box: number, nextReviewAt: string): MasteryRow => ({
    wordId,
    box,
    nextReviewAt,
  })

  it('solo trae palabras vencidas, las más difíciles primero', () => {
    const mastery = [
      row('red', 3, past),
      row('blue', 0, past),
      row('yellow', 1, future),
      row('green', 1, past),
    ]
    expect(dueWords(mastery, now)).toEqual(['blue', 'green', 'red'])
  })

  it('limita la cantidad de palabras', () => {
    const ids = colorsWorld.words.map((w) => w.id)
    expect(
      dueWords(
        ids.map((id) => row(id, 0, past)),
        now,
      ),
    ).toHaveLength(MAX_REVIEW_WORDS)
  })

  it('ofrece repaso solo con al menos 2 palabras vencidas', () => {
    expect(hasReview([row('red', 0, past), row('blue', 0, future)], now)).toBe(false)
    expect(hasReview([row('red', 0, past), row('blue', 0, past)], now)).toBe(true)
  })

  it('mezcla mundos y usa distractores ya practicados en el mismo mundo', () => {
    const mastery = [row('red', 0, past), row('blue', 2, future), row('dog', 0, past), row('cat', 1, future)]
    const rounds = buildReviewRounds([colorsWorld, animalsWorld], mastery, now, seeded(1))
    const taps = rounds.filter((r) => r.round.kind === 'listen-tap')
    expect(taps).toHaveLength(2)
    for (const { world, round } of taps) {
      if (round.kind !== 'listen-tap') continue
      const practiced = mastery.map((m) => m.wordId)
      round.options.forEach((o) => {
        expect(practiced).toContain(o)
        expect(world.words.some((w) => w.id === o)).toBe(true)
      })
    }
    expect(rounds.filter((r) => r.round.kind === 'say-it')).toHaveLength(2)
  })
})

describe('recompensas', () => {
  it('un sticker por lección; el del jefe es un trofeo', () => {
    const stickers = allStickers([colorsWorld])
    expect(stickers).toHaveLength(colorsWorld.lessons.length)
    const boss = colorsWorld.lessons.find((l) => l.isBoss)!
    expect(stickerFor(colorsWorld, boss).wordId).toBeNull()
    expect(stickerFor(colorsWorld, colorsWorld.lessons[0]).wordId).toBe(colorsWorld.lessons[0].newWords[0])
  })

  it('la ropa de Pip se desbloquea por estrellas', () => {
    expect(unlockedAccessories(0)).toEqual([])
    expect(unlockedAccessories(16)).toEqual(['party-hat', 'sunglasses'])
    expect(newAccessories(4, 5)).toEqual(['party-hat'])
    expect(newAccessories(5, 15)).toEqual([])
    expect(newAccessories(15, 46)).toEqual(['sunglasses', 'bow-tie', 'crown'])
  })
})
