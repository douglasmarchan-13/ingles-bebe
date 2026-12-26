import react from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // `npm run test:int` (mode=integration) corre solo las pruebas contra el Supabase local.
  const integration = mode === 'integration'
  return {
    plugins: [react()],
    server: {
      // Permite abrir la app desde el celular en la misma red Wi-Fi.
      host: true,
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
