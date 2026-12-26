import { useCallback, useRef } from 'react'

/**
 * Ayuda para soltar sobre un destino (la canasta): dice si un punto de la
 * pantalla (en coordenadas de página, como las da motion) cae dentro.
 * Margen generoso: los dedos pequeños no son precisos.
 */
export function useDropTarget<T extends HTMLElement>(margin = 40) {
  const ref = useRef<T>(null)
  const isOver = useCallback(
    (point: { x: number; y: number }) => {
      const el = ref.current
      if (!el) return false
      const r = el.getBoundingClientRect()
      const x = point.x - window.scrollX
      const y = point.y - window.scrollY
      return x >= r.left - margin && x <= r.right + margin && y >= r.top - margin && y <= r.bottom + margin
    },
    [margin],
  )
  return { ref, isOver }
}
