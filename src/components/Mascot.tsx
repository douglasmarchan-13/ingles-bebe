import { motion, useReducedMotion, type TargetAndTransition } from 'motion/react'
import type { AccessoryId } from '../rewards/rewards.ts'

export type MascotMood = 'happy' | 'cheer' | 'thinking' | 'sleepy'

interface MascotProps {
  mood?: MascotMood
  /** Ancho en px. */
  size?: number
  /** Animación de "respirar" en reposo. */
  idle?: boolean
  /** Ropa que el niño le puso a Pip con sus estrellas. */
  accessory?: AccessoryId | null
  className?: string
}

const moodAnimation: Record<MascotMood, TargetAndTransition> = {
  happy: { y: [0, -6, 0], transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } },
  cheer: {
    y: [0, -28, 0],
    rotate: [0, -6, 6, 0],
    transition: { duration: 0.7, repeat: Infinity, repeatDelay: 0.3 },
  },
  thinking: { rotate: [0, -4, 0], transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' } },
  sleepy: { scaleY: [1, 0.97, 1], transition: { duration: 3.5, repeat: Infinity, ease: 'easeInOut' } },
}

/**
 * Pip, el zorrito guía de Little Explorers (personaje original).
 * Toda la ilustración es SVG: nítida en cualquier pantalla y sin archivos.
 */
export function Mascot({ mood = 'happy', size = 220, idle = true, accessory, className }: MascotProps) {
  const reduceMotion = useReducedMotion()
  const animate = idle && !reduceMotion ? moodAnimation[mood] : undefined

  return (
    <motion.svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 200 200"
      role="img"
      aria-label={`Pip the fox is ${mood}`}
      animate={animate}
      style={{ originY: 1, overflow: 'visible' }}
    >
      {/* Sombra en el piso */}
      <ellipse cx="100" cy="192" rx="52" ry="6" fill="#000" opacity="0.08" />

      {/* Cola */}
      <path d="M135 170 Q190 160 180 110 Q172 135 140 145 Z" fill="var(--pip-orange)" />
      <path d="M180 110 Q186 128 176 140 Q170 126 172 116 Z" fill="var(--pip-cream)" />

      {/* Cuerpo */}
      <ellipse cx="100" cy="160" rx="42" ry="32" fill="var(--pip-orange)" />
      <ellipse cx="100" cy="166" rx="26" ry="22" fill="var(--pip-cream)" />
      {/* Patitas */}
      <ellipse cx="80" cy="188" rx="12" ry="7" fill="var(--pip-orange-dark)" />
      <ellipse cx="120" cy="188" rx="12" ry="7" fill="var(--pip-orange-dark)" />

      {/* Orejas */}
      <path d="M48 72 L58 14 L96 50 Z" fill="var(--pip-orange)" />
      <path d="M58 58 L63 28 L84 48 Z" fill="var(--pip-orange-dark)" />
      <path d="M152 72 L142 14 L104 50 Z" fill="var(--pip-orange)" />
      <path d="M142 58 L137 28 L116 48 Z" fill="var(--pip-orange-dark)" />

      {/* Cabeza */}
      <ellipse cx="100" cy="88" rx="60" ry="50" fill="var(--pip-orange)" />
      {/* Antifaz claro */}
      <path d="M42 96 Q100 62 158 96 Q134 138 100 138 Q66 138 42 96 Z" fill="var(--pip-cream)" />

      {/* Mejillas */}
      <circle cx="62" cy="108" r="8" fill="var(--brand-berry)" opacity="0.45" />
      <circle cx="138" cy="108" r="8" fill="var(--brand-berry)" opacity="0.45" />

      <Eyes mood={mood} />

      {/* Nariz */}
      <ellipse cx="100" cy="108" rx="8" ry="6" fill="var(--ink)" />
      <Mouth mood={mood} />
      {accessory && <Accessory id={accessory} />}
    </motion.svg>
  )
}

function Eyes({ mood }: { mood: MascotMood }) {
  if (mood === 'cheer') {
    // Ojitos felices cerrados: ^ ^
    return (
      <g stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M70 90 Q78 80 86 90" />
        <path d="M114 90 Q122 80 130 90" />
      </g>
    )
  }
  if (mood === 'sleepy') {
    return (
      <g stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M70 88 Q78 94 86 88" />
        <path d="M114 88 Q122 94 130 88" />
      </g>
    )
  }
  const lookUp = mood === 'thinking' ? -4 : 0
  return (
    <g>
      <circle cx="78" cy={88 + lookUp} r="8" fill="var(--ink)" />
      <circle cx="122" cy={88 + lookUp} r="8" fill="var(--ink)" />
      <circle cx="81" cy={85 + lookUp} r="3" fill="#fff" />
      <circle cx="125" cy={85 + lookUp} r="3" fill="#fff" />
    </g>
  )
}

function Mouth({ mood }: { mood: MascotMood }) {
  if (mood === 'cheer') {
    return (
      <path
        d="M88 116 Q100 134 112 116 Z"
        fill="var(--brand-berry-dark)"
        stroke="var(--ink)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    )
  }
  if (mood === 'thinking') {
    return <path d="M92 120 L108 118" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" />
  }
  if (mood === 'sleepy') {
    return <ellipse cx="100" cy="121" rx="4" ry="3" fill="var(--ink)" />
  }
  return (
    <path
      d="M88 116 Q100 128 112 116"
      stroke="var(--ink)"
      strokeWidth="4"
      strokeLinecap="round"
      fill="none"
    />
  )
}

/** Ropa de Pip (dibujada encima del personaje). */
export function Accessory({ id }: { id: AccessoryId }) {
  switch (id) {
    case 'party-hat':
      return (
        <g>
          <path d="M78 44 L100 -4 L122 44 Z" fill="var(--brand-berry)" />
          <path d="M84 32 L116 32 M90 18 L110 18" stroke="var(--brand-sun)" strokeWidth="6" />
          <circle cx="100" cy="-6" r="7" fill="var(--brand-sun)" />
        </g>
      )
    case 'sunglasses':
      return (
        <g>
          <rect x="60" y="76" width="34" height="24" rx="10" fill="var(--ink)" />
          <rect x="106" y="76" width="34" height="24" rx="10" fill="var(--ink)" />
          <path d="M94 84 Q100 80 106 84" stroke="var(--ink)" strokeWidth="5" fill="none" />
          <path d="M66 82 L76 82" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <path d="M112 82 L122 82" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </g>
      )
    case 'bow-tie':
      return (
        <g>
          <path d="M100 138 L76 126 L76 152 Z" fill="var(--brand-grape)" />
          <path d="M100 138 L124 126 L124 152 Z" fill="var(--brand-grape)" />
          <circle cx="100" cy="139" r="7" fill="var(--brand-grape-dark)" />
        </g>
      )
    case 'crown':
      return (
        <g>
          <path
            d="M72 46 L76 14 L90 30 L100 8 L110 30 L124 14 L128 46 Z"
            fill="var(--brand-sun)"
            stroke="var(--brand-sun-dark)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="100" cy="34" r="5" fill="var(--brand-berry)" />
          <circle cx="84" cy="38" r="3.5" fill="var(--brand-sky)" />
          <circle cx="116" cy="38" r="3.5" fill="var(--brand-sky)" />
        </g>
      )
    case 'wizard-hat':
      return (
        <g>
          <ellipse cx="100" cy="44" rx="44" ry="9" fill="var(--brand-grape-dark)" />
          <path d="M70 44 Q92 10 112 -22 Q118 10 130 44 Z" fill="var(--brand-grape)" />
          <path d="M96 20 l3 6 6 2 -6 2 -3 6 -3 -6 -6 -2 6 -2 Z" fill="var(--brand-sun)" />
          <circle cx="114" cy="34" r="3" fill="var(--brand-sun)" />
        </g>
      )
  }
}
