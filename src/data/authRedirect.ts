import { Capacitor } from '@capacitor/core'
import { supabase } from '../lib/supabase.ts'

/**
 * Esquema propio de la app de Android (igual al appId de capacitor.config.ts).
 * Los enlaces de los correos (confirmar cuenta, recuperar contraseña) vuelven a
 * la app con `com.littleexplorers.app://auth/callback?next=...`.
 * Debe estar en "Redirect URLs" de Supabase Auth.
 */
export const APP_SCHEME = 'com.littleexplorers.app'
export const AUTH_CALLBACK = `${APP_SCHEME}://auth/callback`

/** Solo se aceptan destinos internos de la app (nunca otro sitio). */
function safeNext(next: string | null): string {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/parents'
}

/** A dónde debe volver el enlace del correo para terminar en `next`. */
export function authRedirectUrl(next: string, native = Capacitor.isNativePlatform()): string {
  return native ? `${AUTH_CALLBACK}?next=${encodeURIComponent(next)}` : window.location.origin + next
}

export interface AuthCallback {
  /** Ruta de la app a la que ir. */
  next: string
  /** Código PKCE para cambiar por una sesión. */
  code: string | null
  /** Mensaje si el enlace venció o es inválido. */
  error: string | null
}

/** Lee un enlace `com.littleexplorers.app://auth/callback?...`; null si es otro enlace. */
export function parseAuthCallback(url: string): AuthCallback | null {
  if (!url.startsWith(AUTH_CALLBACK)) return null
  const parsed = new URL(url.replace(`${APP_SCHEME}://`, 'https://app/'))
  // Supabase manda los errores en la query o en el hash.
  const hash = new URLSearchParams(parsed.hash.replace(/^#/, ''))
  const param = (name: string) => parsed.searchParams.get(name) ?? hash.get(name)
  const error = param('error_description') ?? param('error')
  return { next: safeNext(param('next')), code: param('code'), error }
}

/**
 * Termina el inicio de sesión de un enlace de correo abierto en la app.
 * Devuelve la ruta a la que navegar, o null si el enlace no es de la app.
 */
export async function completeAuthCallback(url: string): Promise<string | null> {
  const callback = parseAuthCallback(url)
  if (!callback) return null
  if (callback.code && !callback.error) {
    const { error } = await supabase.auth.exchangeCodeForSession(callback.code)
    // Si falla (enlace viejo o abierto en otro teléfono), la pantalla de destino
    // ve que no hay sesión y lo explica.
    if (error) console.warn('No se pudo completar el enlace:', error.message)
  }
  return callback.next
}
