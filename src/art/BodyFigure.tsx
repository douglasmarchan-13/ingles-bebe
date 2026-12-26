import type { KeyboardEvent, ReactNode } from 'react'
import { INK, SKIN, SKIN_SHADE } from './poses.ts'

/**
 * Niño grande para "Simon says: touch your nose!". Cada parte del cuerpo es
 * un botón con zona táctil generosa (dedos pequeños). Las partes que se
 * superponen (ojos sobre la cabeza) van encima, así tocar la frente es "head".
 */

export type BodyPartId = 'head' | 'eyes' | 'nose' | 'mouth' | 'ears' | 'hands' | 'feet' | 'tummy'

interface BodyFigureProps {
  /** Partes que se pueden tocar (las que el niño ya conoce). */
  parts: Array<{ id: BodyPartId; label: string }>
  onTouch: (id: BodyPartId) => void
  /** Parte que brilla como pista. */
  hint?: BodyPartId | null
  /** Parte acertada (brilla en verde). */
  correct?: BodyPartId | null
  size?: number
}

const GLOW = '#ffd23f'

/** Zonas táctiles invisibles de cada parte (viewBox 200×300). */
const HIT: Record<BodyPartId, ReactNode> = {
  head: <circle cx="100" cy="62" r="56" />,
  ears: (
    <>
      <circle cx="46" cy="76" r="18" />
      <circle cx="154" cy="76" r="18" />
    </>
  ),
  eyes: <rect x="64" y="52" width="72" height="28" rx="14" />,
  nose: <circle cx="100" cy="88" r="13" />,
  mouth: <rect x="78" y="100" width="44" height="22" rx="11" />,
  tummy: <rect x="68" y="140" width="64" height="60" rx="20" />,
  hands: (
    <>
      <circle cx="40" cy="200" r="22" />
      <circle cx="160" cy="200" r="22" />
    </>
  ),
  feet: (
    <>
      <ellipse cx="78" cy="280" rx="26" ry="16" />
      <ellipse cx="122" cy="280" rx="26" ry="16" />
    </>
  ),
}

/** Orden de dibujo de las zonas: las pequeñas al final para quedar encima. */
const STACK: BodyPartId[] = ['head', 'tummy', 'hands', 'feet', 'ears', 'eyes', 'mouth', 'nose']

export function BodyFigure({ parts, onTouch, hint, correct, size = 300 }: BodyFigureProps) {
  const available = new Map(parts.map((p) => [p.id, p.label]))
  const keyPress = (id: BodyPartId) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onTouch(id)
    }
  }
  return (
    <svg width={size * (2 / 3)} height={size} viewBox="0 0 200 300" role="group" aria-label="Body">
      {/* Piernas y pies */}
      <path d="M88 196 L84 268 M112 196 L116 268" stroke="#3a56a8" strokeWidth="18" strokeLinecap="round" />
      <ellipse cx="78" cy="278" rx="18" ry="10" fill={INK} />
      <ellipse cx="122" cy="278" rx="18" ry="10" fill={INK} />
      {/* Brazos y manos */}
      <path d="M74 134 L42 196 M126 134 L158 196" stroke={SKIN} strokeWidth="14" strokeLinecap="round" />
      <circle cx="40" cy="200" r="13" fill={SKIN} stroke={SKIN_SHADE} strokeWidth="2" />
      <circle cx="160" cy="200" r="13" fill={SKIN} stroke={SKIN_SHADE} strokeWidth="2" />
      {/* Cuerpo */}
      <rect x="66" y="122" width="68" height="86" rx="24" fill="#4cc9f0" />
      <circle cx="100" cy="172" r="4" fill="#2a9bc4" />
      {/* Cabeza */}
      <circle cx="46" cy="76" r="12" fill={SKIN} />
      <circle cx="154" cy="76" r="12" fill={SKIN} />
      <circle cx="100" cy="70" r="50" fill={SKIN} />
      <path d="M50 64 Q48 18 100 18 Q152 18 150 64 Q138 36 100 38 Q62 36 50 64 Z" fill="#6b3e1e" />
      <ellipse cx="82" cy="66" rx="8" ry="9" fill="#fff" />
      <ellipse cx="118" cy="66" rx="8" ry="9" fill="#fff" />
      <circle cx="83" cy="67" r="5" fill={INK} />
      <circle cx="119" cy="67" r="5" fill={INK} />
      <path d="M100 76 Q94 90 100 92 Q106 92 104 88" fill={SKIN_SHADE} />
      <path d="M84 106 Q100 120 116 106 Q100 111 84 106 Z" fill="#d84a5f" />

      {/* Zonas táctiles */}
      {STACK.filter((id) => available.has(id)).map((id) => (
        <g
          key={id}
          role="button"
          tabIndex={0}
          aria-label={available.get(id)}
          onClick={() => onTouch(id)}
          onKeyDown={keyPress(id)}
          style={{ cursor: 'pointer' }}
          fill={correct === id ? '#3fbf4f' : GLOW}
          fillOpacity={correct === id ? 0.45 : hint === id ? 0.55 : 0}
        >
          {HIT[id]}
        </g>
      ))}
    </svg>
  )
}
