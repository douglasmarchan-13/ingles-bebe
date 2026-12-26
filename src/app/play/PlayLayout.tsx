import { useEffect } from 'react'
import { Navigate, Outlet, useMatch } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { useActiveChild, useSession } from '../../state/session.ts'
import { startPlaySession, touchPlaySession } from '../../progress/progressRepo.ts'
import { flushOutbox, pullChildProgress } from '../../progress/sync.ts'
import { addPlaySeconds, getPlayTime, remainingSeconds, TICK_SECONDS } from '../../progress/playTime.ts'
import { TimeUpScreen } from './TimeUpScreen.tsx'

/** Cada cuánto se guarda la hora de fin de la sesión (por si la app se cierra de golpe). */
const HEARTBEAT_MS = 60_000

/**
 * Envuelve el mapa y las lecciones del niño activo:
 *  - trae su progreso del servidor (si hay internet) y sube lo pendiente
 *  - registra la sesión de juego (para el reporte de tiempo de los padres)
 *  - cuenta el tiempo de hoy y aplica el límite diario que eligió el adulto
 */
export function PlayLayout() {
  const status = useSession((s) => s.status)
  const child = useActiveChild()
  const childId = child?.id
  const tenantId = child?.tenantId
  // Una lección empezada se deja terminar; el límite se aplica al volver al mapa.
  const lessonMatch = useMatch('/play/lesson/:lessonId')
  const reviewMatch = useMatch('/play/review')
  const inLesson = lessonMatch !== null || reviewMatch !== null
  const today = useLiveQuery(() => (childId ? getPlayTime(childId) : undefined), [childId])
  const remaining = remainingSeconds(child?.dailyLimitMinutes ?? null, today)
  const timeUp = remaining !== null && remaining <= 0

  useEffect(() => {
    if (!childId || !tenantId) return
    const ref = { id: childId, tenantId }
    const startedAt = new Date().toISOString()
    const session = startPlaySession(ref)
    void pullChildProgress(childId).then(() => flushOutbox())

    // Solo cuenta mientras la app está a la vista (no con la pantalla apagada).
    const tick = setInterval(() => {
      if (document.visibilityState === 'visible') void addPlaySeconds(childId, TICK_SECONDS)
    }, TICK_SECONDS * 1000)
    const heartbeat = setInterval(() => {
      void session.then((id) => touchPlaySession(ref, id, startedAt))
    }, HEARTBEAT_MS)

    return () => {
      clearInterval(tick)
      clearInterval(heartbeat)
      void session.then((id) => touchPlaySession(ref, id, startedAt)).then(() => flushOutbox())
    }
  }, [childId, tenantId])

  if (status === 'loading') return null
  if (!child) return <Navigate to="/who" replace />
  if (timeUp && !inLesson) return <TimeUpScreen child={child} />
  return <Outlet />
}
