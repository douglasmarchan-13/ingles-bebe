import Dexie from 'dexie'
import { expect, it } from 'vitest'
import { LocalDB } from './localdb.ts'

it('al actualizar convierte las estrellas de la escala 1-3 a la de 1-5', async () => {
  const old = new Dexie('upgrade-test')
  old.version(2).stores({
    children: 'id, tenantId',
    lessonProgress: '[childId+lessonId], childId',
    wordMastery: '[childId+wordId], childId, [childId+nextReviewAt]',
    rewards: '[childId+rewardId], childId',
    outbox: '++id, createdAt',
    playTime: '[childId+day], childId',
  })
  await old
    .table('lessonProgress')
    .bulkAdd([1, 2, 3].map((n) => ({ childId: 'c', lessonId: `l${n}`, stars: n })))
  await old.table('outbox').bulkAdd([
    { table: 'lesson_progress', payload: { stars: 3 }, createdAt: '', tries: 0 },
    { table: 'word_mastery', payload: { box: 3 }, createdAt: '', tries: 0 },
  ])
  old.close()

  const db = new LocalDB('upgrade-test')
  expect((await db.lessonProgress.toArray()).map((p) => p.stars)).toEqual([1, 4, 5])
  expect((await db.outbox.toArray()).map((o) => o.payload)).toEqual([{ stars: 5 }, { box: 3 }])
  db.close()
})
