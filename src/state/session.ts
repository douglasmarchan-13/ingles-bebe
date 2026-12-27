import { create } from 'zustand'
import { supabase } from '../lib/supabase.ts'
import { getMyFamily, type Family } from '../data/family.ts'
import { listChildren, type Child } from '../data/children.ts'

/**
 * Estado de la sesión:
 *  loading      → leyendo la sesión guardada
 *  signedOut    → ningún adulto ha iniciado sesión en este teléfono
 *  needsFamily  → el adulto entró pero aún no creó su familia
 *  ready        → familia cargada; los niños pueden elegir su perfil
 */
export type SessionStatus = 'loading' | 'signedOut' | 'needsFamily' | 'ready'

/** Cuánto dura abierta la zona de padres tras pasar el candado para adultos. */
export const PARENT_UNLOCK_MS = 5 * 60 * 1000

const FAMILY_CACHE_KEY = 'le.family'
const ACTIVE_CHILD_KEY = 'le.activeChild'

interface SessionState {
  status: SessionStatus
  userEmail: string | null
  family: Family | null
  children: Child[]
  activeChildId: string | null
  parentUnlockedUntil: number
  error: string | null

  /** Lee la sesión y se suscribe a cambios de autenticación. Llamar una vez. */
  init: () => () => void
  /** Recarga familia y niños desde el servidor (o la copia local). */
  refresh: () => Promise<void>
  selectChild: (id: string) => void
  clearActiveChild: () => void
  unlockParents: () => void
  lockParents: () => void
}

function readCachedFamily(): Family | null {
  try {
    const raw = localStorage.getItem(FAMILY_CACHE_KEY)
    return raw ? (JSON.parse(raw) as Family) : null
  } catch {
    return null
  }
}

export const useSession = create<SessionState>((set, get) => ({
  status: 'loading',
  userEmail: null,
  family: null,
  children: [],
  // Se recuerda solo durante la sesión del navegador: al volver a abrir la app
  // el niño elige de nuevo en "Who's playing?".
  activeChildId: sessionStorage.getItem(ACTIVE_CHILD_KEY),
  parentUnlockedUntil: 0,
  error: null,

  init: () => {
    const load = async (email: string | null) => {
      if (!email) {
        localStorage.removeItem(FAMILY_CACHE_KEY)
        sessionStorage.removeItem(ACTIVE_CHILD_KEY)
        set({ status: 'signedOut', userEmail: null, family: null, children: [], activeChildId: null })
        return
      }
      set({ userEmail: email })
      await get().refresh()
    }

    void supabase.auth.getSession().then(({ data }) => load(data.session?.user.email ?? null))

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const changed = ['SIGNED_IN', 'SIGNED_OUT', 'USER_UPDATED', 'PASSWORD_RECOVERY']
      if (changed.includes(event)) {
        // Fuera del callback: supabase-js recomienda no llamar a la API dentro de él.
        setTimeout(() => void load(session?.user.email ?? null), 0)
      }
    })
    return () => data.subscription.unsubscribe()
  },

  refresh: async () => {
    let family: Family | null
    try {
      family = await getMyFamily()
      if (family) localStorage.setItem(FAMILY_CACHE_KEY, JSON.stringify(family))
      else localStorage.removeItem(FAMILY_CACHE_KEY)
    } catch {
      // Sin internet: usar la última familia conocida.
      family = readCachedFamily()
      if (!family) {
        set({
          error: 'No internet connection.',
          status: get().status === 'loading' ? 'signedOut' : get().status,
        })
        return
      }
    }

    if (!family) {
      set({ status: 'needsFamily', family: null, children: [], error: null })
      return
    }

    try {
      const children = await listChildren(family.id)
      const activeChildId = children.some((c) => c.id === get().activeChildId) ? get().activeChildId : null
      if (!activeChildId) sessionStorage.removeItem(ACTIVE_CHILD_KEY)
      set({ status: 'ready', family, children, activeChildId, error: null })
    } catch (error) {
      set({ status: 'ready', family, error: (error as Error).message })
    }
  },

  selectChild: (id) => {
    sessionStorage.setItem(ACTIVE_CHILD_KEY, id)
    set({ activeChildId: id })
  },

  clearActiveChild: () => {
    sessionStorage.removeItem(ACTIVE_CHILD_KEY)
    set({ activeChildId: null })
  },

  unlockParents: () => set({ parentUnlockedUntil: Date.now() + PARENT_UNLOCK_MS }),
  lockParents: () => set({ parentUnlockedUntil: 0 }),
}))

export function useActiveChild(): Child | null {
  return useSession((s) => s.children.find((c) => c.id === s.activeChildId) ?? null)
}
