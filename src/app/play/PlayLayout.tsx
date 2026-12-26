import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router'
import { useActiveChild, useSession } from '../../state/session.ts'
import { endPlaySession, startPlaySession } from '../../progress/progressRepo.ts'
import { flushOutbox, pullChildProgress } from '../../progress/sync.ts'

/**
 * Envuelve el mapa y las lecciones del niño activo:
 *  - trae su progreso del servidor (si hay internet) y sube lo pendiente
 *  - registra la sesión de juego (para el reporte de tiempo de los padres)
 */
export function PlayLayout() {
  const status = useSession((s) => s.status)
  const child = useActiveChild()
  const childId = child?.id
  const tenantId = child?.tenantId

  useEffect(() => {
    if (!childId || !tenantId) return
    const ref = { id: childId, tenantId }
    const startedAt = new Date().toISOString()
    const session = startPlaySession(ref)
    void pullChildProgress(childId).then(() => flushOutbox())

    return () => {
      void session.then((id) => endPlaySession(ref, id, startedAt)).then(() => flushOutbox())
    }
  }, [childId, tenantId])

  if (status === 'loading') return null
  if (!child) return <Navigate to="/who" replace />
  return <Outlet />
}
