import { describe, expect, it } from 'vitest'
import { colorsWorld } from '../content/worlds/colors.ts'
import { helloWorld } from '../content/worlds/hello.ts'
import { buildReport, sessionMinutesByDay } from './report.ts'
import { localDay, remainingSeconds } from '../progress/playTime.ts'

const now = new Date(2026, 11, 26, 18, 0) // sábado 26 dic, hora local

describe('reporte para padres', () => {
  it('cuenta estrellas, lecciones y palabras aprendidas o en práctica', () => {
    const report = buildReport([helloWorld, colorsWorld], {
      lessons: [
        { lessonId: 'hello-1', stars: 5 },
        { lessonId: 'hello-2', stars: 3 }, // jugada, pero sin aprobar
        { lessonId: 'colors-1', stars: 4 },
      ],
      mastery: [
        { wordId: 'hello', box: 3 },
        { wordId: 'red', box: 2 },
        { wordId: 'blue', box: 0 },
      ],
      minutesByDay: new Map([[localDay(now), 12]]),
      now,
    })
    expect(report.stars).toBe(12)
    expect(report.lessonsDone).toBe(2)
    expect(report.worlds.map((w) => w.done)).toEqual([1, 1])
    expect(report.learned.map((w) => w.word.id)).toEqual(['hello', 'red'])
    expect(report.practicing.map((w) => w.word.id)).toEqual(['blue'])
    expect(report.days).toHaveLength(7)
    expect(report.days.at(-1)).toMatchObject({ label: 'Sat', minutes: 12 })
    expect(report.todayMinutes).toBe(12)
    expect(report.weekMinutes).toBe(12)
  })

  it('suma minutos por día y descarta sesiones abiertas o absurdas', () => {
    const start = new Date(2026, 11, 26, 9, 0)
    const at = (min: number) => new Date(start.getTime() + min * 60_000).toISOString()
    const minutes = sessionMinutesByDay([
      { startedAt: start.toISOString(), endedAt: at(10) },
      { startedAt: at(60), endedAt: at(65) },
      { startedAt: at(120), endedAt: null },
      { startedAt: at(200), endedAt: at(200 + 600) }, // 10 h: se cuenta como 3 h
    ])
    expect(minutes.get(localDay(start))).toBe(15 + 180)
  })
})

describe('límite diario', () => {
  it('sin límite no hay cuenta regresiva', () => {
    expect(remainingSeconds(null, { childId: 'c', day: 'd', seconds: 9999, bonusSeconds: 0 })).toBeNull()
  })

  it('resta lo jugado y suma los minutos extra del adulto', () => {
    expect(remainingSeconds(20, undefined)).toBe(1200)
    expect(remainingSeconds(20, { childId: 'c', day: 'd', seconds: 1200, bonusSeconds: 0 })).toBe(0)
    expect(remainingSeconds(20, { childId: 'c', day: 'd', seconds: 1200, bonusSeconds: 600 })).toBe(600)
  })

  it('el día es el local', () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})
