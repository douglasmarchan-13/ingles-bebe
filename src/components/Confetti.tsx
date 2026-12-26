import { useMemo } from 'react'
import { motion, useReducedMotion } from 'motion/react'

const COLORS = ['#ffd23f', '#ff6fa5', '#4cc9f0', '#6bd66b', '#9b6bff', '#ff8c42']

interface ConfettiProps {
  /** Cambiar este valor dispara una nueva lluvia de confeti. 0 = nada. */
  burst: number
  pieces?: number
}

/** Confeti de celebración (sin librerías: solo divs animados). */
export function Confetti({ burst, pieces = 28 }: ConfettiProps) {
  const reduce = useReducedMotion()
  const parts = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => {
        // Determinista según burst e índice: sin Math.random durante el render.
        const r = (n: number) => {
          const x = Math.sin((burst + 1) * 9301 + i * 49297 + n * 233) * 10000
          return x - Math.floor(x)
        }
        return {
          x: (r(1) - 0.5) * 360,
          y: -120 - r(2) * 220,
          rotate: r(3) * 720 - 360,
          color: COLORS[i % COLORS.length],
          delay: r(4) * 0.1,
          round: r(5) > 0.5,
        }
      }),
    [burst, pieces],
  )

  if (!burst || reduce) return null

  return (
    <div
      key={burst}
      aria-hidden
      style={{ position: 'fixed', left: '50%', top: '55%', pointerEvents: 'none', zIndex: 50 }}
    >
      {parts.map((p, i) => (
        <motion.span
          key={i}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 420], opacity: [1, 1, 0], rotate: p.rotate }}
          transition={{ duration: 1.6, delay: p.delay, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            width: 12,
            height: p.round ? 12 : 18,
            borderRadius: p.round ? '50%' : 3,
            background: p.color,
          }}
        />
      ))}
    </div>
  )
}
