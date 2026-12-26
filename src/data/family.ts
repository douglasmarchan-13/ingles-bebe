import { supabase } from '../lib/supabase.ts'

/** Versión de la política de privacidad que acepta el adulto al crear la familia. */
export const PRIVACY_POLICY_VERSION = 'v1-draft'

export interface Family {
  id: string
  name: string
  role: 'owner' | 'guardian' | 'teacher'
}

/** Familia del adulto conectado (la primera, si pertenece a varias), o null. */
export async function getMyFamily(): Promise<Family | null> {
  const { data, error } = await supabase
    .from('tenant_members')
    .select('role, tenants ( id, name )')
    .order('created_at')
    .limit(1)
    .maybeSingle()
  if (error) throw error
  if (!data?.tenants) return null
  return { id: data.tenants.id, name: data.tenants.name, role: data.role }
}

export async function createFamily(name: string): Promise<string> {
  const { data, error } = await supabase.rpc('create_family', {
    p_name: name.trim(),
    p_policy_version: PRIVACY_POLICY_VERSION,
  })
  if (error) throw error
  return data
}

export async function renameFamily(id: string, name: string): Promise<void> {
  const { error } = await supabase.from('tenants').update({ name: name.trim() }).eq('id', id)
  if (error) throw error
}

/** Borra la familia y todos los datos de sus niños. Solo el owner. */
export async function deleteFamily(id: string): Promise<void> {
  const { error } = await supabase.rpc('delete_family', { p_tenant_id: id })
  if (error) throw error
}
