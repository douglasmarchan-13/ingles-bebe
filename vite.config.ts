import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { loadEnv } from 'vite'
import { configDefaults, defineConfig } from 'vitest/config'
import { SUPABASE_PROXY_PATH } from './src/lib/devHost.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // `npm run test:int` (mode=integration) corre solo las pruebas contra el Supabase local.
  const integration = mode === 'integration'
  // `npm run dev:phone` (mode=phone) sirve por HTTPS: Chrome solo deja usar el
  // micrófono en páginas seguras, y http://192.168.x.x no lo es. El Supabase local
  // (http) se reenvía por el mismo servidor para que el navegador no lo bloquee.
  const phone = mode === 'phone'
  const supabaseUrl = loadEnv(mode, process.cwd(), '').VITE_SUPABASE_URL ?? ''
  return {
    plugins: [react(), ...(phone ? [basicSsl()] : [])],
    server: {
      // Permite abrir la app desde el celular en la misma red Wi-Fi.
      host: true,
      proxy:
        phone && supabaseUrl.startsWith('http:')
          ? {
              [SUPABASE_PROXY_PATH]: {
                target: supabaseUrl,
                changeOrigin: true,
                ws: true,
                rewrite: (path: string) => path.slice(SUPABASE_PROXY_PATH.length),
              },
            }
          : undefined,
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      css: { modules: { classNameStrategy: 'non-scoped' } },
      include: integration ? ['src/**/*.int.test.{ts,tsx}'] : ['src/**/*.test.{ts,tsx}'],
      exclude: integration ? configDefaults.exclude : [...configDefaults.exclude, 'src/**/*.int.test.*'],
      testTimeout: integration ? 20_000 : 5_000,
    },
  }
})
