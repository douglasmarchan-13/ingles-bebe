import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import styles from './BigButton.module.css'

export type ButtonColor = 'sun' | 'grass' | 'sky' | 'berry' | 'grape'

interface BigButtonProps {
  children: ReactNode
  onPress?: () => void
  color?: ButtonColor
  size?: 'md' | 'lg'
  /** Texto para lectores de pantalla cuando el botón solo tiene un ícono. */
  label?: string
  disabled?: boolean
}

/**
 * Botón "de juguete": grande, redondo y con un rebote al tocarlo.
 * Zona táctil mínima de 80px (var(--touch-min)).
 */
export function BigButton({
  children,
  onPress,
  color = 'sun',
  size = 'md',
  label,
  disabled,
}: BigButtonProps) {
  return (
    <motion.button
      type="button"
      className={`${styles.button} ${styles[color]} ${styles[size]}`}
      onClick={onPress}
      aria-label={label}
      disabled={disabled}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 500, damping: 18 }}
    >
      {children}
    </motion.button>
  )
}
