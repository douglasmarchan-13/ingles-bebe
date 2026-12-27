/**
 * Prueba de integración del flujo completo de la Fase 1 contra el Supabase
 * local real (no simulado). Requiere `npm run db:start`.
 * Ejecutar: npm run test:int
 */
import { describe, expect, it } from 'vitest'
import { deleteAccount, signIn, signOut, signUp } from './auth.ts'
import { createFamily, deleteFamily, getMyFamily } from './family.ts'
import {
  deleteChild,
  createChild,
  listChildren,
  setPicturePassword,
  updateChild,
  verifyPicturePassword,
} from './children.ts'
import { localdb } from '../lib/localdb.ts'

const unique = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
const PASSWORD = 'test-password-123'

describe('flujo de familia (Supabase local)', () => {
  it('registro → familia → niños → contraseña de dibujos → aislamiento → borrado', async () => {
    // 1. Un adulto se registra; aún no tiene familia.
    const { needsConfirmation } = await signUp(`parent-${unique()}@test.local`, PASSWORD)
    expect(needsConfirmation).toBe(false)
    expect(await getMyFamily()).toBeNull()

    // 2. Crea su familia (con consentimiento) y queda como owner.
    const tenantId = await createFamily('Integration family')
    expect(await getMyFamily()).toEqual({ id: tenantId, name: 'Integration family', role: 'owner' })

    // 3. Agrega dos niños.
    const mateoId = await createChild(tenantId, {
      nickname: ' Mateo ',
      avatar: 'fox',
      birthYear: 2022,
      dailyLimitMinutes: 20,
    })
    const sofiaId = await createChild(tenantId, {
      nickname: 'Sofia',
      avatar: 'bunny',
      birthYear: null,
      dailyLimitMinutes: null,
    })
    let kids = await listChildren(tenantId)
    expect(kids.map((k) => k.nickname)).toEqual(['Mateo', 'Sofia'])
    expect(kids.every((k) => !k.hasPicturePassword)).toBe(true)
    expect(kids.map((k) => k.dailyLimitMinutes)).toEqual([20, null])

    // Se guardan también en el teléfono para jugar sin internet.
    expect(await localdb.children.where('tenantId').equals(tenantId).count()).toBe(2)

    // 4. Edita un perfil.
    await updateChild(sofiaId, {
      nickname: 'Sofi',
      avatar: 'panda',
      birthYear: 2020,
      dailyLimitMinutes: null,
    })

    // 5. Contraseña de dibujos.
    await setPicturePassword(mateoId, ['dog', 'apple', 'star'])
    expect(await verifyPicturePassword(mateoId, ['dog', 'apple', 'star'])).toBe(true)
    expect(await verifyPicturePassword(mateoId, ['star', 'apple', 'dog'])).toBe(false)
    kids = await listChildren(tenantId)
    expect(kids.find((k) => k.id === mateoId)?.hasPicturePassword).toBe(true)
    expect(kids.find((k) => k.id === sofiaId)).toMatchObject({ nickname: 'Sofi', avatar: 'panda' })

    // 6. Otro adulto no ve nada de esta familia.
    await signOut()
    await signUp(`other-${unique()}@test.local`, PASSWORD)
    expect(await getMyFamily()).toBeNull()
    expect(await listChildren(tenantId)).toEqual([])
    await expect(verifyPicturePassword(mateoId, ['dog', 'apple', 'star'])).rejects.toBeTruthy()
    await expect(deleteFamily(tenantId)).rejects.toBeTruthy()
    await expect(
      createChild(tenantId, {
        nickname: 'Intruder',
        avatar: 'cat',
        birthYear: null,
        dailyLimitMinutes: null,
      }),
    ).rejects.toBeTruthy()
    await signOut()
  })

  it('archivar oculta el perfil y borrar la familia elimina todo', async () => {
    await signUp(`parent-${unique()}@test.local`, PASSWORD)
    const tenantId = await createFamily('Temp family')
    const id = await createChild(tenantId, {
      nickname: 'Leo',
      avatar: 'lion',
      birthYear: null,
      dailyLimitMinutes: null,
    })

    await deleteChild(id)
    expect(await listChildren(tenantId)).toEqual([])

    await deleteFamily(tenantId)
    expect(await getMyFamily()).toBeNull()
    await signOut()
  })

  it('una familia tiene como máximo 10 perfiles', async () => {
    await signUp(`parent-${unique()}@test.local`, PASSWORD)
    const tenantId = await createFamily('Big family')
    for (let i = 1; i <= 10; i++) {
      await createChild(tenantId, {
        nickname: `Kid ${i}`,
        avatar: 'bear',
        birthYear: null,
        dailyLimitMinutes: null,
      })
    }
    await expect(
      createChild(tenantId, { nickname: 'Kid 11', avatar: 'bear', birthYear: null, dailyLimitMinutes: null }),
    ).rejects.toThrow('up to 10 profiles')
    await deleteFamily(tenantId)
    await signOut()
  })
})

describe('sincronización del progreso (Supabase local)', () => {
  it('sube el progreso del teléfono y lo recupera en otro teléfono', async () => {
    const { recordLessonResult, startPlaySession, endPlaySession } =
      await import('../progress/progressRepo.ts')
    const { flushOutbox, pullChildProgress } = await import('../progress/sync.ts')
    const { supabase } = await import('../lib/supabase.ts')

    await signUp(`parent-${unique()}@test.local`, PASSWORD)
    const tenantId = await createFamily('Sync family')
    const childId = await createChild(tenantId, {
      nickname: 'Mia',
      avatar: 'cat',
      birthYear: null,
      dailyLimitMinutes: null,
    })
    const child = { id: childId, tenantId }

    // Juega en el "teléfono 1".
    const session = await startPlaySession(child)
    await recordLessonResult(
      child,
      'hello-1',
      3,
      new Map([
        ['hello', { correct: 1, wrong: 0 }],
        ['bye', { correct: 0, wrong: 1 }],
      ]),
    )
    await endPlaySession(child, session, new Date(Date.now() - 60_000).toISOString())
    // 1 lección + 2 palabras + 1 sesión (el fin reemplaza al inicio pendiente).
    expect(await flushOutbox()).toBe(4)
    expect(await localdb.outbox.count()).toBe(0)

    const server = await supabase
      .from('lesson_progress')
      .select('stars, attempts, tenant_id')
      .eq('child_id', childId)
    expect(server.data).toEqual([{ stars: 3, attempts: 1, tenant_id: tenantId }])
    const sessions = await supabase.from('play_sessions').select('ended_at').eq('child_id', childId)
    expect(sessions.data).toHaveLength(1)
    expect(sessions.data?.[0].ended_at).not.toBeNull()

    // "Teléfono 2": sin datos locales, los trae del servidor.
    await localdb.lessonProgress.clear()
    await localdb.wordMastery.clear()
    await pullChildProgress(childId)
    expect(await localdb.lessonProgress.get([childId, 'hello-1'])).toMatchObject({ stars: 3, attempts: 1 })
    expect((await localdb.wordMastery.get([childId, 'hello']))?.box).toBe(1)
    expect((await localdb.wordMastery.get([childId, 'bye']))?.box).toBe(0)

    await deleteFamily(tenantId)
    await signOut()
  })

  it('borrar la cuenta borra al adulto, su familia, sus niños y lo guardado en el teléfono', async () => {
    const email = `delete-${unique()}@test.local`
    await signUp(email, PASSWORD)
    const tenantId = await createFamily('Family to delete')
    const childId = await createChild(tenantId, {
      nickname: 'Ana',
      avatar: 'cat',
      birthYear: null,
      dailyLimitMinutes: null,
    })
    await localdb.wordMastery.put({
      childId,
      wordId: 'hello',
      box: 1,
      correctCount: 1,
      wrongCount: 0,
      nextReviewAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    await deleteAccount()

    expect(await localdb.wordMastery.count()).toBe(0)
    expect(await localdb.children.count()).toBe(0)
    // El usuario ya no existe: no se puede volver a entrar.
    await expect(signIn(email, PASSWORD)).rejects.toThrow('Wrong email or password.')
  })
})
