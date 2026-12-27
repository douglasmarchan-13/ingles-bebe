import Dexie, { type EntityTable } from 'dexie'

/**
 * Base de datos local (IndexedDB) para que la app funcione sin internet.
 *
 * Estrategia offline-first:
 *  1. Toda acción del niño se guarda aquí al instante (el juego nunca espera a la red).
 *  2. Además se encola en `outbox`.
 *  3. Un sincronizador (Fase 2) envía el outbox a Supabase cuando hay conexión.
 */

export interface LocalChild {
  id: string
  tenantId: string
  nickname: string
  avatar: string
  birthYear?: number | null
  /** Minutos de juego por día; null = sin límite. */
  dailyLimitMinutes?: number | null
  hasPicturePassword: boolean
  /** Hash local para verificar la contraseña de dibujos sin internet. */
  pictureHash?: string
}

export interface LocalLessonProgress {
  childId: string
  lessonId: string
  stars: number
  attempts: number
  completedAt: string | null
  updatedAt: string
}

export interface LocalWordMastery {
  childId: string
  wordId: string
  box: number
  correctCount: number
  wrongCount: number
  nextReviewAt: string
  updatedAt: string
}

export interface LocalReward {
  childId: string
  rewardId: string
  unlockedAt: string
}

/** Tiempo jugado por día en este teléfono (para el límite diario). */
export interface LocalPlayTime {
  childId: string
  /** Día local, YYYY-MM-DD. */
  day: string
  seconds: number
  /** Minutos extra que dio un adulto hoy, en segundos. */
  bonusSeconds: number
}

export type OutboxTable = 'lesson_progress' | 'word_mastery' | 'rewards' | 'play_sessions'

export interface OutboxItem {
  id?: number
  table: OutboxTable
  /** Fila lista para hacer upsert en Supabase (snake_case). */
  payload: Record<string, unknown>
  createdAt: string
  tries: number
}

function toFiveStars(stars: number): number {
  if (stars === 3) return 5
  if (stars === 2) return 4
  return stars
}

export class LocalDB extends Dexie {
  children!: EntityTable<LocalChild, 'id'>
  lessonProgress!: Dexie.Table<LocalLessonProgress, [string, string]>
  wordMastery!: Dexie.Table<LocalWordMastery, [string, string]>
  rewards!: Dexie.Table<LocalReward, [string, string]>
  outbox!: EntityTable<OutboxItem, 'id'>
  playTime!: Dexie.Table<LocalPlayTime, [string, string]>

  constructor(name = 'little-explorers') {
    super(name)
    this.version(1).stores({
      children: 'id, tenantId',
      lessonProgress: '[childId+lessonId], childId',
      wordMastery: '[childId+wordId], childId, [childId+nextReviewAt]',
      rewards: '[childId+rewardId], childId',
      outbox: '++id, createdAt',
    })
    // v2 (Fase 4): tiempo de juego diario.
    this.version(2).stores({ playTime: '[childId+day], childId' })
    // v3: las estrellas pasan de 1-3 a 1-5. Lo ya aprobado (2 o 3) sigue aprobado.
    // Misma conversión que supabase/migrations/20261229000000_five_stars.sql.
    this.version(3).upgrade(async (tx) => {
      await tx
        .table<LocalLessonProgress>('lessonProgress')
        .toCollection()
        .modify((p) => {
          p.stars = toFiveStars(p.stars)
        })
      await tx
        .table<OutboxItem>('outbox')
        .filter((o) => o.table === 'lesson_progress')
        .modify((o) => {
          o.payload.stars = toFiveStars(Number(o.payload.stars))
        })
    })
  }
}

export const localdb = new LocalDB()

/** Borra todo lo guardado en este teléfono (al borrar la cuenta). */
export async function clearLocalData(): Promise<void> {
  await localdb.transaction('rw', localdb.tables, async () => {
    await Promise.all(localdb.tables.map((table) => table.clear()))
  })
}
