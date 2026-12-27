import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types.ts'
import { resolveDevUrl } from './devHost.ts'

const rawUrl = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!rawUrl || !key) {
  throw new Error(
    'Faltan VITE_SUPABASE_URL o VITE_SUPABASE_PUBLISHABLE_KEY. Copia .env.example a .env.local.',
  )
}

const url = import.meta.env.DEV ? resolveDevUrl(rawUrl, window.location.hostname, window.location.origin) : rawUrl

/**
 * Cliente único de Supabase. La clave "publishable" es pública por diseño:
 * la seguridad real la imponen las políticas RLS de la base de datos.
 */
export const supabase = createClient<Database>(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    // PKCE: los enlaces de los correos traen un código de un solo uso (no la sesión
    // completa en la URL) y funcionan también al volver a la app de Android.
    flowType: 'pkce',
  },
})
