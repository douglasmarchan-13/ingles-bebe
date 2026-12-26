import { supabase } from '../lib/supabase.ts'
import { localdb } from '../lib/localdb.ts'
import { isNetworkError } from './children.ts'
import { localMinutesByDay } from '../progress/playTime.ts'
import { REPORT_DAYS, sessionMinutesByDay, type ReportInput } from '../parents/report.ts'

/**
 * Sin internet el cliente reintenta cada consulta varias veces (~7 s).
 * Si el servidor no responde en este tiempo se muestra la copia local.
 */
export const REPORT_TIMEOUT_MS = 5000

/** Consulta cancelada por el límite de tiempo (o error de red). */
function isOfflineError(error: unknown): boolean {
  const message = String((error as { message?: string })?.message)
  return isNetworkError(error) || /^(AbortError|TimeoutError)/.test(message)
}

export interface ReportData extends Omit<ReportInput, 'now'> {
  /** false si no hubo internet y se usan solo los datos de este teléfono. */
  online: boolean
}

/**
 * Datos del reporte de un niño. Con internet vienen del servidor (todos los
 * teléfonos de la familia); sin internet, de lo guardado en este teléfono.
 */
export async function loadReportData(childId: string, now = new Date()): Promise<ReportData> {
  const since = new Date(now)
  since.setDate(since.getDate() - REPORT_DAYS)
  try {
    if (typeof navigator !== 'undefined' && !navigator.onLine) throw new TypeError('offline')
    const signal = AbortSignal.timeout(REPORT_TIMEOUT_MS)
    const [lessons, mastery, sessions] = await Promise.all([
      supabase.from('lesson_progress').select('lesson_id, stars').eq('child_id', childId).abortSignal(signal),
      supabase.from('word_mastery').select('word_id, box').eq('child_id', childId).abortSignal(signal),
      supabase
        .from('play_sessions')
        .select('started_at, ended_at')
        .eq('child_id', childId)
        .gte('started_at', since.toISOString())
        .abortSignal(signal),
    ])
    const error = lessons.error ?? mastery.error ?? sessions.error
    if (error) throw error
    return {
      online: true,
      lessons: (lessons.data ?? []).map((l) => ({ lessonId: l.lesson_id, stars: l.stars })),
      mastery: (mastery.data ?? []).map((m) => ({ wordId: m.word_id, box: m.box })),
      minutesByDay: sessionMinutesByDay(
        (sessions.data ?? []).map((s) => ({ startedAt: s.started_at, endedAt: s.ended_at })),
      ),
    }
  } catch (error) {
    // Solo sin conexión se usa la copia local; otro error se muestra.
    if (!isOfflineError(error)) throw error
    const [lessons, mastery, minutesByDay] = await Promise.all([
      localdb.lessonProgress.where('childId').equals(childId).toArray(),
      localdb.wordMastery.where('childId').equals(childId).toArray(),
      localMinutesByDay(childId),
    ])
    return {
      online: false,
      lessons: lessons.map((l) => ({ lessonId: l.lessonId, stars: l.stars })),
      mastery: mastery.map((m) => ({ wordId: m.wordId, box: m.box })),
      minutesByDay,
    }
  }
}
