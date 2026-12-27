import { isPassed } from '../engine/scoring.ts'
import type { Word, World } from '../content/types.ts'
import { localDay } from '../progress/playTime.ts'

/**
 * Reporte para los padres: qué aprendió y cuánto juega. Funciones puras
 * (sin red ni base de datos) para poder probarlas.
 */

/** Desde la caja 2 de Leitner (la acertó varias veces seguidas) la palabra cuenta como aprendida. */
export const LEARNED_BOX = 2
export const REPORT_DAYS = 7
/** Una sesión más larga que esto es un error de reloj o una app olvidada abierta. */
const MAX_SESSION_MINUTES = 180

export interface ReportInput {
  lessons: Array<{ lessonId: string; stars: number }>
  mastery: Array<{ wordId: string; box: number }>
  minutesByDay: Map<string, number>
  now: Date
}

export interface WorldProgress {
  id: string
  title: string
  emoji: string
  color: string
  done: number
  total: number
}

export interface DayMinutes {
  day: string
  /** Etiqueta corta en inglés: Mon, Tue… */
  label: string
  minutes: number
}

export interface WordRef {
  worldId: string
  word: Word
}

export interface ChildReport {
  stars: number
  lessonsDone: number
  lessonsTotal: number
  worlds: WorldProgress[]
  learned: WordRef[]
  practicing: WordRef[]
  days: DayMinutes[]
  todayMinutes: number
  weekMinutes: number
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function buildReport(worlds: World[], input: ReportInput): ChildReport {
  const stars = new Map(input.lessons.map((l) => [l.lessonId, l.stars]))
  const box = new Map(input.mastery.map((m) => [m.wordId, m.box]))

  const worldRows = worlds.map((w) => ({
    id: w.id,
    title: w.title,
    emoji: w.emoji,
    color: w.color,
    done: w.lessons.filter((l) => isPassed(stars.get(l.id) ?? 0)).length,
    total: w.lessons.length,
  }))

  const learned: WordRef[] = []
  const practicing: WordRef[] = []
  for (const w of worlds) {
    for (const word of w.words) {
      const b = box.get(word.id)
      if (b === undefined) continue
      ;(b >= LEARNED_BOX ? learned : practicing).push({ worldId: w.id, word })
    }
  }

  const days: DayMinutes[] = []
  for (let i = REPORT_DAYS - 1; i >= 0; i--) {
    const d = new Date(input.now)
    d.setDate(d.getDate() - i)
    const day = localDay(d)
    days.push({ day, label: DAY_LABELS[d.getDay()], minutes: input.minutesByDay.get(day) ?? 0 })
  }

  return {
    stars: [...stars.values()].reduce((a, b) => a + b, 0),
    lessonsDone: worldRows.reduce((a, w) => a + w.done, 0),
    lessonsTotal: worldRows.reduce((a, w) => a + w.total, 0),
    worlds: worldRows,
    learned,
    practicing,
    days,
    todayMinutes: days.at(-1)?.minutes ?? 0,
    weekMinutes: days.reduce((a, d) => a + d.minutes, 0),
  }
}

/** Suma los minutos de las sesiones de juego por día local (el día en que empezaron). */
export function sessionMinutesByDay(
  sessions: Array<{ startedAt: string; endedAt: string | null }>,
): Map<string, number> {
  const seconds = new Map<string, number>()
  for (const s of sessions) {
    if (!s.endedAt) continue
    const start = new Date(s.startedAt)
    const secs = Math.min(
      MAX_SESSION_MINUTES * 60,
      Math.max(0, (new Date(s.endedAt).getTime() - start.getTime()) / 1000),
    )
    const day = localDay(start)
    seconds.set(day, (seconds.get(day) ?? 0) + secs)
  }
  return new Map([...seconds].map(([day, s]) => [day, Math.round(s / 60)]))
}
