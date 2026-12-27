import { describe, expect, it, vi } from 'vitest'

const exchange = vi.fn(async (_code: string) => ({ error: null }))
vi.mock('../lib/supabase.ts', () => ({
  supabase: { auth: { exchangeCodeForSession: (code: string) => exchange(code) } },
}))

const { authRedirectUrl, completeAuthCallback, parseAuthCallback } = await import('./authRedirect.ts')

describe('enlaces de los correos de la cuenta', () => {
  it('en Android vuelve a la app; en la web, a la misma página', () => {
    expect(authRedirectUrl('/parents/reset-password', true)).toBe(
      'com.littleexplorers.app://auth/callback?next=%2Fparents%2Freset-password',
    )
    expect(authRedirectUrl('/parents', false)).toBe(window.location.origin + '/parents')
  })

  it('lee el código y el destino', () => {
    expect(
      parseAuthCallback('com.littleexplorers.app://auth/callback?next=%2Fparents%2Freset-password&code=abc'),
    ).toEqual({ next: '/parents/reset-password', code: 'abc', error: null })
  })

  it('lee los errores que Supabase manda en la query o en el hash', () => {
    const fromHash = parseAuthCallback(
      'com.littleexplorers.app://auth/callback?next=%2Fparents#error=access_denied&error_description=Email+link+is+invalid+or+has+expired',
    )
    expect(fromHash?.error).toBe('Email link is invalid or has expired')
    expect(parseAuthCallback('com.littleexplorers.app://auth/callback?error=access_denied')?.error).toBe(
      'access_denied',
    )
  })

  it('nunca manda a otro sitio y por defecto va a la zona de padres', () => {
    const base = 'com.littleexplorers.app://auth/callback?code=x&next='
    expect(parseAuthCallback(base + encodeURIComponent('https://evil.example'))?.next).toBe('/parents')
    expect(parseAuthCallback(base + encodeURIComponent('//evil.example'))?.next).toBe('/parents')
    expect(parseAuthCallback('com.littleexplorers.app://auth/callback?code=x')?.next).toBe('/parents')
  })

  it('ignora enlaces que no son de la cuenta', () => {
    expect(parseAuthCallback('https://example.com/?code=x')).toBeNull()
    expect(parseAuthCallback('com.littleexplorers.app://otra-cosa')).toBeNull()
  })

  it('cambia el código por una sesión y devuelve el destino', async () => {
    exchange.mockClear()
    const next = await completeAuthCallback('com.littleexplorers.app://auth/callback?next=%2Fparents&code=c1')
    expect(exchange).toHaveBeenCalledWith('c1')
    expect(next).toBe('/parents')
  })

  it('con un enlace vencido no intenta iniciar sesión', async () => {
    exchange.mockClear()
    const next = await completeAuthCallback(
      'com.littleexplorers.app://auth/callback?next=%2Fparents%2Freset-password&code=c2&error=otp_expired',
    )
    expect(exchange).not.toHaveBeenCalled()
    expect(next).toBe('/parents/reset-password')
  })
})
