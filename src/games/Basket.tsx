import { forwardRef, type ReactNode } from 'react'
import { motion } from 'motion/react'
import styles from './dragdrop.module.css'

interface BasketProps {
  /** Lo que ya está dentro de la canasta. */
  children?: ReactNode
  /** Resalta la canasta cuando algo pasa por encima. */
  active?: boolean
  label?: string
}

/** Canasta de destino para los juegos de arrastrar. */
export const Basket = forwardRef<HTMLDivElement, BasketProps>(function Basket(
  { children, active, label = 'Basket' },
  ref,
) {
  return (
    <motion.div
      ref={ref}
      className={styles.basket}
      data-active={active}
      aria-label={label}
      role="img"
      animate={active ? { scale: 1.06 } : { scale: 1 }}
    >
      <div className={styles.basketContents}>{children}</div>
      <svg className={styles.basketArt} viewBox="0 0 200 110" aria-hidden>
        <path
          d="M30 20 Q100 -30 170 20"
          stroke="#a0662f"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M12 30 H188 L168 104 Q166 110 158 110 H42 Q34 110 32 104 Z" fill="#d9954a" />
        <g stroke="#b5742f" strokeWidth="5" strokeLinecap="round">
          <path d="M24 52 H176 M30 76 H170" />
          <path d="M60 30 L64 108 M100 30 V108 M140 30 L136 108" />
        </g>
        <rect x="6" y="24" width="188" height="14" rx="7" fill="#c47f37" />
      </svg>
    </motion.div>
  )
})
