/**
 * Prueba de integración del flujo completo de la Fase 1 contra el Supabase
 * local real (no simulado). Requiere `npm run db:start`.
 * Ejecutar: npm run test:int
 */
import { describe, expect, it } from 'vitest'
import { signOut, signUp } from './auth.ts'
import { createFamily, deleteFamily, getMyFamily } from './family.ts'
import {
  archiveChild,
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
    const mateoId = await createChild(tenantId, { nickname: ' Mateo ', avatar: 'fox', birthYear: 2022 })
    const sofiaId = await createChild(tenantId, { nickname: 'Sofia', avatar: 'bunny', birthYear: null })
    let kids = await listChildren(tenantId)
    expect(kids.map((k) => k.nickname)).toEqual(['Mateo', 'Sofia'])
    expect(kids.every((k) => !k.hasPicturePassword)).toBe(true)

    // Se guardan también en el teléfono para jugar sin internet.
    expect(await localdb.children.where('tenantId').equals(tenantId).count()).toBe(2)

    // 4. Edita un perfil.
    await updateChild(sofiaId, { nickname: 'Sofi', avatar: 'panda', birthYear: 2020 })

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
      createChild(tenantId, { nickname: 'Intruder', avatar: 'cat', birthYear: null }),
    ).rejects.toBeTruthy()
    await signOut()
  })

  it('archivar oculta el perfil y borrar la familia elimina todo', async () => {
    await signUp(`parent-${unique()}@test.local`, PASSWORD)
    const tenantId = await createFamily('Temp family')
    const id = await createChild(tenantId, { nickname: 'Leo', avatar: 'lion', birthYear: null })

    await archiveChild(id)
    expect(await listChildren(tenantId)).toEqual([])

    await deleteFamily(tenantId)
    expect(await getMyFamily()).toBeNull()
    await signOut()
  })

  it('una familia tiene como máximo 10 perfiles', async () => {
    await signUp(`parent-${unique()}@test.local`, PASSWORD)
    const tenantId = await createFamily('Big family')
    for (let i = 1; i <= 10; i++) {
      await createChild(tenantId, { nickname: `Kid ${i}`, avatar: 'bear', birthYear: null })
    }
    await expect(
      createChild(tenantId, { nickname: 'Kid 11', avatar: 'bear', birthYear: null }),
    ).rejects.toThrow('up to 10 profiles')
    await deleteFamily(tenantId)
    await signOut()
  })
})
