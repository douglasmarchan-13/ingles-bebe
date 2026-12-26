import { supabase } from '../lib/supabase.ts'
import { localdb, type OutboxTable } from '../lib/localdb.ts'

/**
 * Sincronización con Supabase:
 *  - flushOutbox: sube los cambios locales pendientes, en orden.
 *  - pullChildProgress: trae el progreso guardado en el servidor (p. ej. de
 *    otro teléfono) y lo combina con el local sin perder avances.
 */

const CONFLICT_KEYS: Record<OutboxTable, string> = {
  lesson_progress: 'child_id,lesson_id',
  word_mastery: 'child_id,word_id',
  rewards: 'child_id,reward_id',
  play_sessions: 'id',
}

/** Tras tantos errores no relacionados con la red, el cambio se descarta. */
const MAX_TRIES = 5

let flushing: Promise<number> | null = null

function isNetworkError(error: unknown): boolean {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return true
  const message = String((error as { message?: string })?.message ?? error)
  return message.includes('fetch') || message.includes('Network') || message.includes('network')
}

async function hasSession(): Promise<boolean> {
  const { data } = await supabase.auth.getSession()
  return data.session !== null
}

/** Sube el outbox. Devuelve cuántos cambios se enviaron. Nunca lanza. */
export function flushOutbox(): Promise<number> {
  flushing ??= (async () => {
    let sent = 0
    try {
      if (!(await hasSession())) return 0
      const items = await localdb.outbox.orderBy('id').toArray()
      for (const item of items) {
        const query = supabase.from(item.table).upsert(item.payload as never, {
          onConflict: CONFLICT_KEYS[item.table],
          ignoreDuplicates: item.table === 'rewards',
        })
        const { error } = await query
        if (!error) {
          await localdb.outbox.delete(item.id!)
          sent++
          continue
        }
        if (isNetworkError(error)) break
        // Error de datos (p. ej. el perfil fue borrado): reintentar unas veces y descartar.
        if (item.tries + 1 >= MAX_TRIES) await localdb.outbox.delete(item.id!)
        else await localdb.outbox.update(item.id!, { tries: item.tries + 1 })
      }
    } catch {
      // Sin red: se reintenta en la próxima ocasión.
    } finally {
      flushing = null
    }
    return sent
  })()
  return flushing
}

/** Trae el progreso del servidor y lo combina con el local (gana el mayor avance). */
export async function pullChildProgress(childId: string): Promise<void> {
  try {
    const [lessons, words] = await Promise.all([
      supabase
        .from('lesson_progress')
        .select('lesson_id, stars, attempts, completed_at, updated_at')
        .eq('child_id', childId),
      supabase
        .from('word_mastery')
        .select('word_id, box, correct_count, wrong_count, next_review_at, updated_at')
        .eq('child_id', childId),
    ])
    if (lessons.error || words.error) return

    await localdb.transaction('rw', localdb.lessonProgress, localdb.wordMastery, async () => {
      for (const r of lessons.data) {
        const local = await localdb.lessonProgress.get([childId, r.lesson_id])
        const completedAt =
          [local?.completedAt, r.completed_at].filter((d): d is string => Boolean(d)).sort()[0] ?? null
        await localdb.lessonProgress.put({
          childId,
          lessonId: r.lesson_id,
          stars: Math.max(local?.stars ?? 0, r.stars),
          attempts: Math.max(local?.attempts ?? 0, r.attempts),
          completedAt,
          updatedAt: local && local.updatedAt > r.updated_at ? local.updatedAt : r.updated_at,
        })
      }
      for (const r of words.data) {
        const local = await localdb.wordMastery.get([childId, r.word_id])
        if (local && local.updatedAt >= r.updated_at) continue
        await localdb.wordMastery.put({
          childId,
          wordId: r.word_id,
          box: r.box,
          correctCount: r.correct_count,
          wrongCount: r.wrong_count,
          nextReviewAt: r.next_review_at,
          updatedAt: r.updated_at,
        })
      }
    })
  } catch {
    // Sin red: se juega con lo local.
  }
}

let started = false

/** Sincroniza al volver la conexión, al salir de la app y cada minuto. */
export function startAutoSync(): void {
  if (started || typeof window === 'undefined') return
  started = true
  const flush = () => void flushOutbox()
  window.addEventListener('online', flush)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
  })
  setInterval(flush, 60_000)
  flush()
}
