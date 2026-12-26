import { beforeEach, describe, expect, it, vi } from 'vitest'
import { supabaseMock } from '../test/mockSupabase.ts'

vi.mock('../lib/supabase.ts', () => ({ supabase: supabaseMock }))

const { localdb } = await import('../lib/localdb.ts')
const {
  getLessonProgress,
  getWordMastery,
  recordLessonResult,
  recordReviewResult,
  startPlaySession,
  endPlaySession,
  touchPlaySession,
} = await import('./progressRepo.ts')
const { flushOutbox } = await import('./sync.ts')

const child = { id: 'c1', tenantId: 't1' }
const now = new Date('2026-12-26T10:00:00Z')

function mockUpsert(result: { error: unknown }) {
  const upsert = vi.fn(async () => result)
  supabaseMock.from.mockReturnValue({ upsert } as never)
  return upsert
}

describe('progreso local', () => {
  beforeEach(async () => {
    await Promise.all([localdb.lessonProgress.clear(), localdb.wordMastery.clear(), localdb.outbox.clear()])
  })

  it('el repaso solo cambia el dominio de palabras, sin tocar lecciones', async () => {
    await recordReviewResult(child, new Map([['red', { correct: 1, wrong: 0 }]]), now)
    expect(await getLessonProgress('c1')).toEqual([])
    const [m] = await getWordMastery('c1')
    expect(m).toMatchObject({ wordId: 'red', box: 1 })
    expect((await localdb.outbox.toArray()).map((o) => o.table)).toEqual(['word_mastery'])
  })

  it('guarda la mejor marca, cuenta intentos y actualiza el dominio de palabras', async () => {
    const results = new Map([
      ['red', { correct: 1, wrong: 0 }],
      ['blue', { correct: 0, wrong: 1 }],
    ])
    await recordLessonResult(child, 'colors-1', 3, results, now)
    await recordLessonResult(child, 'colors-1', 1, new Map(), now)

    const [p] = await getLessonProgress('c1')
    expect(p).toMatchObject({ stars: 3, attempts: 2, completedAt: now.toISOString() })
    expect((await localdb.wordMastery.get(['c1', 'red']))?.box).toBe(1)
    expect((await localdb.wordMastery.get(['c1', 'blue']))?.box).toBe(0)

    const outbox = await localdb.outbox.toArray()
    expect(outbox.map((o) => o.table)).toEqual([
      'lesson_progress',
      'word_mastery',
      'word_mastery',
      'lesson_progress',
    ])
    expect(outbox[0].payload).toMatchObject({
      child_id: 'c1',
      tenant_id: 't1',
      lesson_id: 'colors-1',
      stars: 3,
    })
  })

  it('registra inicio y fin de la sesión de juego', async () => {
    const id = await startPlaySession(child, now)
    // El latido de cada minuto reemplaza la versión pendiente (no llena el outbox).
    await touchPlaySession(child, id, now.toISOString(), new Date('2026-12-26T10:01:00Z'))
    await endPlaySession(child, id, now.toISOString(), new Date('2026-12-26T10:10:00Z'))
    const items = await localdb.outbox.toArray()
    expect(items).toHaveLength(1)
    expect(items[0].payload).toMatchObject({
      id,
      started_at: now.toISOString(),
      ended_at: '2026-12-26T10:10:00.000Z',
    })
  })

  it('no reemplaza una versión que ya se intentó subir', async () => {
    const id = await startPlaySession(child, now)
    await localdb.outbox.toCollection().modify({ tries: 1 })
    await endPlaySession(child, id, now.toISOString(), new Date('2026-12-26T10:10:00Z'))
    expect(await localdb.outbox.count()).toBe(2)
  })
})

describe('sincronización', () => {
  beforeEach(async () => {
    await localdb.outbox.clear()
    supabaseMock.auth.getSession.mockResolvedValue({ data: { session: { user: {} } } } as never)
    await recordLessonResult(child, 'hello-1', 2, new Map([['hello', { correct: 1, wrong: 0 }]]), now)
  })

  it('sube todo y vacía el outbox', async () => {
    const upsert = mockUpsert({ error: null })
    expect(await flushOutbox()).toBe(2)
    expect(await localdb.outbox.count()).toBe(0)
    expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ lesson_id: 'hello-1' }), {
      onConflict: 'child_id,lesson_id',
      ignoreDuplicates: false,
    })
  })

  it('sin red se detiene y conserva los cambios', async () => {
    mockUpsert({ error: { message: 'TypeError: Failed to fetch' } })
    expect(await flushOutbox()).toBe(0)
    expect(await localdb.outbox.count()).toBe(2)
  })

  it('un error de datos se reintenta y luego se descarta', async () => {
    mockUpsert({ error: { message: 'violates row-level security policy', code: '42501' } })
    for (let i = 0; i < 4; i++) await flushOutbox()
    expect((await localdb.outbox.toArray())[0].tries).toBe(4)
    await flushOutbox()
    expect(await localdb.outbox.count()).toBe(0)
  })

  it('sin sesión de adulto no intenta subir', async () => {
    supabaseMock.auth.getSession.mockResolvedValue({ data: { session: null } } as never)
    const upsert = mockUpsert({ error: null })
    expect(await flushOutbox()).toBe(0)
    expect(upsert).not.toHaveBeenCalled()
  })
})
