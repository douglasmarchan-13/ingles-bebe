import { useState } from 'react'
import { Navigate, Outlet } from 'react-router'
import { useSession } from '../state/session.ts'
import { AdultGate } from './AdultGate.tsx'

/**
 * Protege la zona de padres: exige sesión de adulto, familia creada y haber
 * pasado el candado para adultos en los últimos minutos.
 *
 * El vencimiento se evalúa al entrar a la zona (este layout queda montado
 * mientras el adulto navega dentro), así nunca se pierde un formulario a medias.
 */
export function ParentGuard() {
  const status = useSession((s) => s.status)
  const unlockedUntil = useSession((s) => s.parentUnlockedUntil)
  const [enteredAt] = useState(() => Date.now())

  if (status === 'loading') return null
  if (status === 'signedOut') return <Navigate to="/parents/login" replace />
  if (status === 'needsFamily') return <Navigate to="/parents/setup" replace />
  if (unlockedUntil <= enteredAt) return <AdultGate />
  return <Outlet />
}
