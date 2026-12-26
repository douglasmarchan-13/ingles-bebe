import { localdb, type LocalLessonProgress, type LocalWordMastery, type OutboxItem } from '../lib/localdb.ts'
import { applyResult } from '../engine/leitner.ts'
import type { WordResult } from '../engine/scoring.ts'
import type { WordId } from '../content/types.ts'

/**
 * Progreso del niño, guardado primero en el teléfono (offline-first).
 * Cada cambio se encola en el outbox para subirlo a Supabase (ver sync.ts).
 */

export interface ChildRef {
  id: string
  tenantId: string
}

function outbox(table: OutboxItem['table'], payload: Record<string, unknown>, now: string): OutboxItem {
  return { table, payload, createdAt: now, tries: 0 }
}

export async function getLessonProgress(childId: string): Promise<LocalLessonProgress[]> {
  return localdb.lessonProgress.where('childId').equals(childId).toArray()
}

export function starsMap(progress: LocalLessonProgress[]): Map<string, number> {
  return new Map(progress.map((p) => [p.lessonId, p.stars]))
}

/**
 * Guarda el resultado de una lección terminada:
 *  - estrellas: se conserva la mejor marca
 *  - intentos: +1
 *  - dominio de cada palabra: caja de Leitner según acierto a la primera
 */
export async function recordLessonResult(
  child: ChildRef,
  lessonId: string,
  stars: number,
  results: Map<WordId, WordResult>,
  now = new Date(),
): Promise<void> {
  const iso = now.toISOString()

  await localdb.transaction('rw', localdb.lessonProgress, localdb.wordMastery, localdb.outbox, async () => {
    const prev = await localdb.lessonProgress.get([child.id, lessonId])
    const lesson: LocalLessonProgress = {
      childId: child.id,
      lessonId,
      stars: Math.max(prev?.stars ?? 0, stars),
      attempts: (prev?.attempts ?? 0) + 1,
      completedAt: prev?.completedAt ?? iso,
      updatedAt: iso,
    }
    await localdb.lessonProgress.put(lesson)
    await localdb.outbox.add(
      outbox(
        'lesson_progress',
        {
          child_id: child.id,
          tenant_id: child.tenantId,
          lesson_id: lessonId,
          stars: lesson.stars,
          attempts: lesson.attempts,
          completed_at: lesson.completedAt,
        },
        iso,
      ),
    )

    await saveMastery(child, results, now)
  })
}

/** Actualiza la caja de Leitner de cada palabra (dentro de una transacción). */
async function saveMastery(child: ChildRef, results: Map<WordId, WordResult>, now: Date): Promise<void> {
  const iso = now.toISOString()
  for (const [wordId, r] of results) {
    const before = await localdb.wordMastery.get([child.id, wordId])
    // Una palabra fallada alguna vez en la lección cuenta como "a repasar".
    const m = applyResult(before, r.wrong === 0, now)
    await localdb.wordMastery.put({ childId: child.id, wordId, ...m, updatedAt: iso })
    await localdb.outbox.add(
      outbox(
        'word_mastery',
        {
          child_id: child.id,
          tenant_id: child.tenantId,
          word_id: wordId,
          box: m.box,
          correct_count: m.correctCount,
          wrong_count: m.wrongCount,
          next_review_at: m.nextReviewAt,
        },
        iso,
      ),
    )
  }
}

export async function getWordMastery(childId: string): Promise<LocalWordMastery[]> {
  return localdb.wordMastery.where('childId').equals(childId).toArray()
}

/**
 * Guarda un repaso: solo cambia el dominio de las palabras (el repaso no es
 * una lección, así que no tiene estrellas ni fila en lesson_progress).
 */
export async function recordReviewResult(
  child: ChildRef,
  results: Map<WordId, WordResult>,
  now = new Date(),
): Promise<void> {
  await localdb.transaction('rw', localdb.wordMastery, localdb.outbox, () => saveMastery(child, results, now))
}

/** Registra el inicio de una sesión de juego. Devuelve su id. */
export async function startPlaySession(child: ChildRef, now = new Date()): Promise<string> {
  const id = crypto.randomUUID()
  const iso = now.toISOString()
  await localdb.outbox.add(
    outbox('play_sessions', { id, child_id: child.id, tenant_id: child.tenantId, started_at: iso }, iso),
  )
  return id
}

/**
 * Actualiza la hora de fin de la sesión. Se llama cada minuto mientras se
 * juega (así, si el teléfono cierra la app de golpe, el tiempo no se pierde)
 * y al salir. Reemplaza la versión pendiente para no llenar el outbox.
 */
export async function touchPlaySession(
  child: ChildRef,
  sessionId: string,
  startedAt: string,
  now = new Date(),
): Promise<void> {
  const iso = now.toISOString()
  await localdb.transaction('rw', localdb.outbox, async () => {
    await localdb.outbox
      .filter((o) => o.table === 'play_sessions' && o.payload.id === sessionId && o.tries === 0)
      .delete()
    await localdb.outbox.add(
      outbox(
        'play_sessions',
        {
          id: sessionId,
          child_id: child.id,
          tenant_id: child.tenantId,
          started_at: startedAt,
          ended_at: iso,
        },
        iso,
      ),
    )
  })
}

/** Cierra la sesión de juego (al salir de la zona de juego). */
export const endPlaySession = touchPlaySession
