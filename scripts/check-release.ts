/**
 * Antes de empaquetar la versión para Google Play: comprueba que la app apunte
 * al Supabase de producción (no al de tu PC) y que la firma esté configurada.
 * Uso: npm run android:release
 */
import { existsSync } from 'node:fs'
import { loadEnv } from 'vite'
import { LEGAL_CONTACT_EMAIL, LEGAL_OWNER, PRIVACY_POLICY_VERSION } from '../src/content/legal.ts'

const env = loadEnv('production', process.cwd(), 'VITE_')
const problems: string[] = []

const url = env.VITE_SUPABASE_URL ?? ''
if (!url) problems.push('Falta VITE_SUPABASE_URL en .env.production.local')
else if (!url.startsWith('https://') || /localhost|127\.0\.0\.1|192\.168\./.test(url))
  problems.push(`VITE_SUPABASE_URL apunta a "${url}". Para Play debe ser el proyecto de supabase.co (https).`)
if (!env.VITE_SUPABASE_PUBLISHABLE_KEY)
  problems.push('Falta VITE_SUPABASE_PUBLISHABLE_KEY en .env.production.local')
if (!existsSync('android/keystore.properties'))
  problems.push('Falta android/keystore.properties (la llave de firma). Ver PUBLICACION.md.')

if (!LEGAL_CONTACT_EMAIL)
  problems.push('Falta LEGAL_CONTACT_EMAIL en src/content/legal.ts (correo público de privacidad).')
if (!LEGAL_OWNER) problems.push('Falta LEGAL_OWNER en src/content/legal.ts (responsable de la app y país).')
if (PRIVACY_POLICY_VERSION.includes('draft'))
  problems.push(
    'La política de privacidad sigue en borrador: revísala y cambia PRIVACY_POLICY_VERSION (p. ej. "v1").',
  )

if (problems.length) {
  console.error('No se puede preparar la versión para Play:\n' + problems.map((p) => `  - ${p}`).join('\n'))
  process.exit(1)
}
console.log(`Versión de producción → ${url}`)
