import { supabase } from '../lib/supabase.ts'
import { localdb, type LocalChild } from '../lib/localdb.ts'
import { localPictureHash } from '../profiles/pictureHash.ts'

export type Child = Omit<LocalChild, 'pictureHash' | 'birthYear' | 'dailyLimitMinutes'> & {
  birthYear: number | null
  dailyLimitMinutes: number | null
}

export interface ChildInput {
  nickname: string
  avatar: string
  birthYear: number | null
  dailyLimitMinutes: number | null
}

export function isNetworkError(error: unknown): boolean {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return true
  return error instanceof TypeError || String((error as { message?: string })?.message).includes('fetch')
}

/**
 * Perfiles activos de la familia. Si no hay internet, devuelve la copia local
 * para que el niño pueda jugar igual.
 */
export async function listChildren(tenantId: string): Promise<Child[]> {
  try {
    const { data, error } = await supabase.rpc('list_children', { p_tenant_id: tenantId })
    if (error) throw error
    const children: Child[] = data.map((row) => ({
      id: row.id,
      tenantId: row.tenant_id,
      nickname: row.nickname,
      avatar: row.avatar,
      birthYear: row.birth_year ?? null,
      dailyLimitMinutes: row.daily_limit_minutes ?? null,
      hasPicturePassword: row.has_picture_password,
    }))
    await cacheChildren(tenantId, children)
    return children
  } catch (error) {
    if (!isNetworkError(error)) throw error
    const cached = await localdb.children.where('tenantId').equals(tenantId).sortBy('nickname')
    return cached.map(({ pictureHash: _hash, ...c }) => ({
      ...c,
      birthYear: c.birthYear ?? null,
      dailyLimitMinutes: c.dailyLimitMinutes ?? null,
    }))
  }
}

/** Guarda la copia local conservando los hashes de contraseña ya conocidos. */
async function cacheChildren(tenantId: string, children: Child[]): Promise<void> {
  await localdb.transaction('rw', localdb.children, async () => {
    const existing = await localdb.children.where('tenantId').equals(tenantId).toArray()
    const hashes = new Map(existing.map((c) => [c.id, c.pictureHash]))
    await localdb.children.where('tenantId').equals(tenantId).delete()
    await localdb.children.bulkPut(
      children.map((c) => ({
        ...c,
        // Si ya no tiene contraseña, se descarta el hash local.
        pictureHash: c.hasPicturePassword ? hashes.get(c.id) : undefined,
      })),
    )
  })
}

export async function createChild(tenantId: string, input: ChildInput): Promise<string> {
  const { data, error } = await supabase
    .from('children')
    .insert({
      tenant_id: tenantId,
      nickname: input.nickname.trim(),
      avatar: input.avatar,
      birth_year: input.birthYear,
      daily_limit_minutes: input.dailyLimitMinutes,
    })
    .select('id')
    .single()
  if (error) {
    if (error.code === '23514' && error.message.includes('at most 10')) {
      throw new Error('A family can have up to 10 profiles.')
    }
    throw error
  }
  return data.id
}

export async function updateChild(id: string, input: ChildInput): Promise<void> {
  const { error } = await supabase
    .from('children')
    .update({
      nickname: input.nickname.trim(),
      avatar: input.avatar,
      birth_year: input.birthYear,
      daily_limit_minutes: input.dailyLimitMinutes,
    })
    .eq('id', id)
  if (error) throw error
}

/** Oculta el perfil (se puede recuperar). El borrado total es delete_family. */
/**
 * Borra definitivamente el perfil de un niño y todo su progreso (en el servidor
 * en cascada, y en este teléfono). Solo el dueño de la familia puede hacerlo.
 */
export async function deleteChild(id: string): Promise<void> {
  const { data, error } = await supabase.from('children').delete().eq('id', id).select('id')
  if (error) throw error
  // RLS no da error si no hay permiso: simplemente no borra nada.
  if (!data?.length) throw new Error('Only the family owner can delete a profile.')
  await forgetChildLocally(id)
}

/** Quita del teléfono todo lo guardado de un niño (también lo pendiente de subir). */
export async function forgetChildLocally(id: string): Promise<void> {
  await localdb.transaction(
    'rw',
    [
      localdb.children,
      localdb.lessonProgress,
      localdb.wordMastery,
      localdb.rewards,
      localdb.playTime,
      localdb.outbox,
    ],
    async () => {
      await localdb.children.delete(id)
      await localdb.lessonProgress.where('childId').equals(id).delete()
      await localdb.wordMastery.where('childId').equals(id).delete()
      await localdb.rewards.where('childId').equals(id).delete()
      await localdb.playTime.where('childId').equals(id).delete()
      await localdb.outbox.filter((item) => item.payload.child_id === id).delete()
    },
  )
}

/** Pone, cambia o (con null) quita la contraseña de dibujos. */
export async function setPicturePassword(childId: string, sequence: string[] | null): Promise<void> {
  const { error } = await supabase.rpc('set_child_picture_password', {
    p_child_id: childId,
    // La función de la BD acepta null para quitar la contraseña.
    p_sequence: sequence as string[],
  })
  if (error) throw error
  await localdb.children.update(childId, {
    hasPicturePassword: sequence !== null,
    pictureHash: sequence ? await localPictureHash(childId, sequence) : undefined,
  })
}

/**
 * Verifica la contraseña de dibujos. Con internet pregunta al servidor y
 * guarda un hash local; sin internet compara contra ese hash.
 * Si no hay forma de verificar (offline y nunca verificado en este equipo),
 * deja pasar: es una protección entre hermanos, no un candado de seguridad.
 */
export async function verifyPicturePassword(childId: string, sequence: string[]): Promise<boolean> {
  try {
    const { data, error } = await supabase.rpc('verify_child_picture_password', {
      p_child_id: childId,
      p_sequence: sequence,
    })
    if (error) throw error
    if (data) {
      await localdb.children.update(childId, { pictureHash: await localPictureHash(childId, sequence) })
    }
    return data
  } catch (error) {
    if (!isNetworkError(error)) throw error
    const cached = await localdb.children.get(childId)
    if (!cached?.pictureHash) return true
    return cached.pictureHash === (await localPictureHash(childId, sequence))
  }
}
