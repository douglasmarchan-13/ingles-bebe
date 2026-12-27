const LOOPBACK = new Set(['127.0.0.1', 'localhost', '[::1]'])

/** Ruta del servidor de Vite que reenvía al Supabase local (ver vite.config.ts). */
export const SUPABASE_PROXY_PATH = '/supabase-local'

/**
 * En desarrollo, si la app se abre desde otro equipo (el celular en el mismo Wi-Fi),
 * "127.0.0.1" apuntaría al propio celular. Se cambia por la dirección de la PC con la
 * que se abrió la página, para llegar al Supabase local. Si la página va por HTTPS
 * (`npm run dev:phone`), se usa el proxy de Vite: el navegador bloquea llamadas
 * http desde una página https. Fuera de esos casos no toca nada.
 */
export function resolveDevUrl(url: string, pageHost: string, pageOrigin = ''): string {
  const parsed = new URL(url)
  if (!LOOPBACK.has(parsed.hostname) || !pageHost || LOOPBACK.has(pageHost)) return url
  if (pageOrigin.startsWith('https:') && parsed.protocol === 'http:') {
    return `${pageOrigin}${SUPABASE_PROXY_PATH}`
  }
  parsed.hostname = pageHost
  return parsed.toString().replace(/\/$/, '')
}
