import { useState } from 'react'
import { motion } from 'motion/react'
import { PICTURE_ICONS, PICTURE_PASSWORD_LENGTH } from '../profiles/catalog.ts'
import styles from './PicturePad.module.css'

interface PicturePadProps {
  /** Se llama al tocar el último ícono, con la secuencia completa. */
  onComplete: (sequence: string[]) => void
  disabled?: boolean
  /** Cambiar este valor limpia la secuencia (p. ej. tras un intento fallido). */
  resetKey?: number
}

/** Teclado de 9 dibujos para la contraseña de los niños. */
export function PicturePad({ onComplete, disabled, resetKey = 0 }: PicturePadProps) {
  const [state, setState] = useState<{ key: number; sequence: string[] }>({ key: resetKey, sequence: [] })
  // Reinicio derivado del prop, sin efectos.
  const sequence = state.key === resetKey ? state.sequence : []

  const tap = (id: string) => {
    if (disabled || sequence.length >= PICTURE_PASSWORD_LENGTH) return
    const next = [...sequence, id]
    setState({ key: resetKey, sequence: next })
    if (next.length === PICTURE_PASSWORD_LENGTH) onComplete(next)
  }

  return (
    <div className={styles.pad}>
      <div
        className={styles.dots}
        aria-live="polite"
        aria-label={`${sequence.length} of ${PICTURE_PASSWORD_LENGTH}`}
      >
        {Array.from({ length: PICTURE_PASSWORD_LENGTH }, (_, i) => {
          const icon = PICTURE_ICONS.find((p) => p.id === sequence[i])
          return (
            <span key={i} className={styles.dot} data-filled={Boolean(icon)}>
              {icon?.emoji}
            </span>
          )
        })}
      </div>
      <div className={styles.grid}>
        {PICTURE_ICONS.map((icon) => (
          <motion.button
            key={icon.id}
            type="button"
            className={styles.key}
            onClick={() => tap(icon.id)}
            disabled={disabled}
            aria-label={icon.name}
            whileTap={{ scale: 0.85 }}
          >
            {icon.emoji}
          </motion.button>
        ))}
      </div>
    </div>
  )
}
