import { describe, expect, it } from 'vitest'
import { colorsWorld } from '../content/worlds/colors.ts'
import { helloWorld } from '../content/worlds/hello.ts'
import { buildRounds, knownWords, roundWords } from './rounds.ts'
import { seeded } from './random.ts'
import { starsFor, wordResults, type RoundOutcome } from './scoring.ts'
import { applyResult, INTERVAL_DAYS } from './leitner.ts'
import { isWorldUnlocked, lessonStatuses, nextLessonId, totalStars } from './unlocks.ts'

const worlds = [helloWorld, colorsWorld]

describe('rondas', () => {
  const lesson1 = colorsWorld.lessons[0]

  it('solo usa palabras ya enseñadas como distractores', () => {
    const known = knownWords(colorsWorld, lesson1)
    expect(known).toEqual(['red', 'blue', 'yellow'])
    for (const seed of [1, 2, 3, 4, 5]) {
      for (const round of buildRounds(colorsWorld, lesson1, seeded(seed))) {
        if (round.kind === 'listen-tap') round.options.forEach((o) => expect(known).toContain(o))
        if (round.kind === 'pop-balloons') round.balloons.forEach((b) => expect(known).toContain(b))
      }
    }
  })

  it('arma las rondas en el orden de las actividades', () => {
    const kinds = buildRounds(colorsWorld, lesson1, seeded(7)).map((r) => r.kind)
    expect(kinds).toEqual([
      'intro',
      'intro',
      'intro',
      'listen-tap',
      'listen-tap',
      'listen-tap',
      'pop-balloons',
      'pop-balloons',
      'say-it',
      'say-it',
      'say-it',
    ])
  })

  it('listen-tap incluye el objetivo y la cantidad de opciones pedida', () => {
    const rounds = buildRounds(colorsWorld, lesson1, seeded(3)).filter((r) => r.kind === 'listen-tap')
    for (const r of rounds) {
      expect(r.options).toContain(r.target)
      expect(r.options).toHaveLength(2)
      expect(new Set(r.options).size).toBe(2)
    }
  })

  it('pop-balloons tiene 8 globos con 3 del objetivo', () => {
    const r = buildRounds(colorsWorld, lesson1, seeded(9)).find((x) => x.kind === 'pop-balloons')!
    expect(r.kind === 'pop-balloons' && r.balloons).toHaveLength(8)
    if (r.kind === 'pop-balloons') expect(r.balloons.filter((b) => b === r.target)).toHaveLength(3)
  })

  it('memory pone cada carta dos veces', () => {
    const boss = colorsWorld.lessons.find((l) => l.isBoss)!
    const memory = buildRounds(colorsWorld, boss, seeded(1)).find((r) => r.kind === 'memory')!
    if (memory.kind !== 'memory') throw new Error()
    expect(memory.cards).toHaveLength(8)
    expect(roundWords(memory)).toHaveLength(4)
  })

  it('con pocas palabras conocidas reduce las opciones sin repetir', () => {
    const r = buildRounds(helloWorld, helloWorld.lessons[0], seeded(2)).find((x) => x.kind === 'listen-tap')!
    if (r.kind !== 'listen-tap') throw new Error()
    expect(new Set(r.options).size).toBe(r.options.length)
  })
})

describe('estrellas', () => {
  const o = (firstTry: boolean, scored = true): RoundOutcome => ({ words: ['red'], firstTry, scored })

  it.each([
    [20, 5],
    [17, 5],
    [16, 4],
    [14, 4],
    [13, 3],
    [10, 3],
    [9, 2],
    [5, 2],
    [4, 1],
  ])('%i de 20 a la primera: %i estrellas', (right, stars) => {
    expect(starsFor(Array.from({ length: 20 }, (_, i) => o(i < right)))).toBe(stars)
  })
  it('siempre al menos 1 estrella', () => {
    expect(starsFor([o(false), o(false), o(false)])).toBe(1)
  })
  it('las rondas sin puntaje no restan', () => {
    expect(starsFor([o(false, false), o(true)])).toBe(5)
    expect(starsFor([o(false, false)])).toBe(5)
  })
  it('resume resultados por palabra', () => {
    const r = wordResults([
      { words: ['red'], firstTry: true, scored: true },
      { words: ['red', 'blue'], firstTry: false, scored: true },
      { words: ['blue'], firstTry: true, scored: false },
    ])
    expect(r.get('red')).toEqual({ correct: 1, wrong: 1 })
    expect(r.get('blue')).toEqual({ correct: 0, wrong: 1 })
  })
})

describe('Leitner', () => {
  const now = new Date('2026-12-26T12:00:00Z')

  it('acertar sube de caja y aleja el repaso', () => {
    const m = applyResult(undefined, true, now)
    expect(m.box).toBe(1)
    expect(new Date(m.nextReviewAt).getTime() - now.getTime()).toBe(INTERVAL_DAYS[1] * 86_400_000)
  })
  it('fallar baja una caja, sin pasar de 0', () => {
    expect(applyResult({ box: 3, correctCount: 3, wrongCount: 0, nextReviewAt: '' }, false, now).box).toBe(2)
    expect(applyResult(undefined, false, now).box).toBe(0)
  })
  it('no pasa de la caja 5', () => {
    expect(applyResult({ box: 5, correctCount: 9, wrongCount: 0, nextReviewAt: '' }, true, now).box).toBe(5)
  })
})

describe('desbloqueos', () => {
  it('al inicio solo está abierta la primera lección', () => {
    const s = lessonStatuses(worlds, new Map())
    expect(s.get('hello-1')?.state).toBe('open')
    expect(s.get('hello-2')?.state).toBe('locked')
    expect(s.get('colors-1')?.state).toBe('locked')
    expect(nextLessonId(worlds, s)).toBe('hello-1')
    expect(isWorldUnlocked(colorsWorld, s)).toBe(false)
  })

  it('aprobar una lección (4 estrellas) abre la siguiente', () => {
    const s = lessonStatuses(worlds, new Map([['hello-1', 4]]))
    expect(s.get('hello-1')).toEqual({ state: 'done', stars: 4 })
    expect(s.get('hello-2')?.state).toBe('open')
    expect(nextLessonId(worlds, s)).toBe('hello-2')
  })

  it('con 3 estrellas o menos hay que repetir la misma lección', () => {
    for (const stars of [1, 2, 3]) {
      const s = lessonStatuses(worlds, new Map([['hello-1', stars]]))
      expect(s.get('hello-1')).toEqual({ state: 'open', stars })
      expect(s.get('hello-2')?.state).toBe('locked')
      expect(nextLessonId(worlds, s)).toBe('hello-1')
    }
  })

  it('no aprobar al jefe deja cerrado el siguiente mundo', () => {
    const progress = new Map(helloWorld.lessons.map((l) => [l.id, l.isBoss ? 3 : 5]))
    expect(isWorldUnlocked(colorsWorld, lessonStatuses(worlds, progress))).toBe(false)
  })

  it('vencer al jefe abre el siguiente mundo', () => {
    const done = new Map(helloWorld.lessons.map((l) => [l.id, 5]))
    const s = lessonStatuses(worlds, done)
    expect(isWorldUnlocked(colorsWorld, s)).toBe(true)
    expect(nextLessonId(worlds, s)).toBe('colors-1')
    expect(totalStars(done)).toBe(helloWorld.lessons.length * 5)
  })
})
