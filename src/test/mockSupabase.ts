import { vi } from 'vitest'

/** Cliente falso para pruebas de pantallas: nunca toca la red. */
export const supabaseMock = {
  auth: {
    getSession: vi.fn(async () => ({ data: { session: null } })),
    onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
    signOut: vi.fn(async () => ({ error: null })),
  },
  rpc: vi.fn(),
  from: vi.fn(),
}
