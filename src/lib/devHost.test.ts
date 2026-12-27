import { describe, expect, it } from 'vitest'
import { resolveDevUrl } from './devHost.ts'

describe('resolveDevUrl', () => {
  it('usa la IP de la PC cuando la página se abre desde el celular', () => {
    expect(resolveDevUrl('http://127.0.0.1:54321', '192.168.100.6')).toBe('http://192.168.100.6:54321')
  })

  it('no cambia nada si la página se abre en la misma PC', () => {
    expect(resolveDevUrl('http://127.0.0.1:54321', 'localhost')).toBe('http://127.0.0.1:54321')
    expect(resolveDevUrl('http://127.0.0.1:54321', '127.0.0.1')).toBe('http://127.0.0.1:54321')
  })

  it('no toca una URL real de Supabase', () => {
    expect(resolveDevUrl('https://abc.supabase.co', '192.168.100.6')).toBe('https://abc.supabase.co')
  })

  it('con HTTPS (dev:phone) pasa por el proxy de Vite', () => {
    expect(resolveDevUrl('http://127.0.0.1:54321', '192.168.100.6', 'https://192.168.100.6:5174')).toBe(
      'https://192.168.100.6:5174/supabase-local',
    )
  })
})
