/**
 * Personas dibujadas en SVG (originales): busto para la familia y niño de
 * cuerpo entero con poses para acciones, cuerpo y pronombres.
 * Todas viven en un viewBox de 120×120.
 */

import { CHEEK, INK, POSES, SKIN, type P, type Pose, type PoseName } from './poses.ts'

// ---------------------------------------------------------------------------
// Busto (familia)
// ---------------------------------------------------------------------------

export type HairStyle = 'short' | 'long' | 'bun' | 'balding' | 'curl' | 'spiky' | 'pigtails'

export interface BustProps {
  hair: HairStyle
  hairColor: string
  shirt: string
  skin?: string
  glasses?: boolean
  mustache?: boolean
  /** 1 = adulto; los niños y el bebé son más pequeños. */
  scale?: number
  /** Desplazamiento horizontal, para poner varias personas juntas. */
  dx?: number
  /** Chupete del bebé. */
  pacifier?: boolean
}

export function Bust({
  hair,
  hairColor,
  shirt,
  skin = SKIN,
  glasses,
  mustache,
  scale = 1,
  dx = 0,
  pacifier,
}: BustProps) {
  // Se escala desde la base (60,120) para que todos "estén de pie" en el mismo suelo.
  return (
    <g transform={`translate(${60 + dx} 120) scale(${scale}) translate(-60 -120)`}>
      {hair === 'long' && <path d="M30 52 Q30 20 60 20 Q90 20 90 52 L92 96 L28 96 Z" fill={hairColor} />}
      {hair === 'pigtails' && (
        <g fill={hairColor}>
          <ellipse cx="28" cy="58" rx="10" ry="16" />
          <ellipse cx="92" cy="58" rx="10" ry="16" />
        </g>
      )}
      {/* Hombros */}
      <path d="M22 120 Q22 88 60 86 Q98 88 98 120 Z" fill={shirt} />
      <path d="M50 86 Q60 96 70 86" fill={skin} />
      {/* Orejas y cabeza */}
      <circle cx="33" cy="56" r="7" fill={skin} />
      <circle cx="87" cy="56" r="7" fill={skin} />
      <circle cx="60" cy="54" r="28" fill={skin} />
      <Hair style={hair} color={hairColor} />
      {/* Cara */}
      <circle cx="50" cy="56" r="4" fill={INK} />
      <circle cx="70" cy="56" r="4" fill={INK} />
      <circle cx="44" cy="66" r="5" fill={CHEEK} opacity="0.6" />
      <circle cx="76" cy="66" r="5" fill={CHEEK} opacity="0.6" />
      {glasses && (
        <g stroke={INK} strokeWidth="2.5" fill="none">
          <circle cx="50" cy="56" r="8" />
          <circle cx="70" cy="56" r="8" />
          <path d="M58 56 H62" />
        </g>
      )}
      {mustache ? (
        <path d="M48 70 Q54 64 60 69 Q66 64 72 70 Q66 73 60 71 Q54 73 48 70 Z" fill={hairColor} />
      ) : null}
      {pacifier ? (
        <g>
          <ellipse cx="60" cy="71" rx="9" ry="6" fill="#7fd3ff" />
          <circle cx="60" cy="71" r="3" fill="#fff" />
        </g>
      ) : (
        <path d="M52 72 Q60 79 68 72" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
      )}
    </g>
  )
}

function Hair({ style, color }: { style: HairStyle; color: string }) {
  switch (style) {
    case 'short':
      return <path d="M32 52 Q30 24 60 24 Q90 24 88 52 Q82 36 60 36 Q38 36 32 52 Z" fill={color} />
    case 'spiky':
      return (
        <path
          d="M32 50 L36 30 L44 36 L48 24 L56 32 L62 22 L68 32 L76 24 L78 36 L86 30 L88 50 Q80 38 60 38 Q40 38 32 50 Z"
          fill={color}
        />
      )
    case 'long':
    case 'pigtails':
      return <path d="M32 52 Q30 24 60 24 Q90 24 88 52 Q76 34 56 40 Q42 44 32 52 Z" fill={color} />
    case 'bun':
      return (
        <g fill={color}>
          <circle cx="60" cy="22" r="11" />
          <path d="M32 50 Q30 26 60 26 Q90 26 88 50 Q80 36 60 36 Q40 36 32 50 Z" />
        </g>
      )
    case 'balding':
      return (
        <g fill={color}>
          <path d="M31 58 Q30 38 40 34 Q38 46 38 58 Z" />
          <path d="M89 58 Q90 38 80 34 Q82 46 82 58 Z" />
        </g>
      )
    case 'curl':
      return (
        <path
          d="M60 27 Q52 20 58 14 Q66 10 66 18"
          stroke={color}
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
      )
  }
}

// ---------------------------------------------------------------------------
// Niño de cuerpo entero con poses
// ---------------------------------------------------------------------------

export interface KidProps {
  pose?: PoseName
  shirt?: string
  pants?: string
  hair?: string
  /** Pelo largo y falda (niña). */
  girl?: boolean
  skin?: string
  /** Transformación extra (para varios niños en una escena). */
  transform?: string
  mouthOpen?: boolean
}

export function Kid({
  pose = 'stand',
  shirt = '#4cc9f0',
  pants = '#3a56a8',
  hair = '#6b3e1e',
  girl = false,
  skin = SKIN,
  transform,
  mouthOpen,
}: KidProps) {
  const p: Pose = POSES[pose]
  const lift = p.lift ?? 0
  const limb = (from: P, mid: P | undefined, to: P, color: string, width: number) => (
    <path
      d={
        mid
          ? `M${from[0]} ${from[1]} L${mid[0]} ${mid[1]} L${to[0]} ${to[1]}`
          : `M${from[0]} ${from[1]} L${to[0]} ${to[1]}`
      }
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  )
  return (
    <g transform={transform}>
      <g transform={`translate(0 ${lift})`}>
        {girl && <path d="M44 22 Q44 6 60 6 Q76 6 76 22 L78 42 L42 42 Z" fill={hair} />}
        {/* Piernas */}
        {limb([54, 80], p.knees?.[0], p.feet[0], pants, 9)}
        {limb([66, 80], p.knees?.[1], p.feet[1], pants, 9)}
        <ellipse cx={p.feet[0][0] - 2} cy={p.feet[0][1] + 3} rx="7" ry="4" fill={INK} />
        <ellipse cx={p.feet[1][0] + 2} cy={p.feet[1][1] + 3} rx="7" ry="4" fill={INK} />
        {/* Cuerpo */}
        {girl ? (
          <path d="M48 46 Q60 42 72 46 L78 84 L42 84 Z" fill={shirt} />
        ) : (
          <rect x="47" y="45" width="26" height="38" rx="10" fill={shirt} />
        )}
        {/* Brazos */}
        {limb([50, 50], p.elbows?.[0], p.hands[0], skin, 7)}
        {limb([70, 50], p.elbows?.[1], p.hands[1], skin, 7)}
        <circle cx={p.hands[0][0]} cy={p.hands[0][1]} r="5" fill={skin} />
        <circle cx={p.hands[1][0]} cy={p.hands[1][1]} r="5" fill={skin} />
        {/* Cabeza */}
        <circle cx="60" cy="27" r="17" fill={skin} />
        {girl ? (
          <path d="M43 26 Q42 10 60 10 Q78 10 77 26 Q70 16 58 19 Q48 21 43 26 Z" fill={hair} />
        ) : (
          <path d="M43 25 Q42 10 60 10 Q78 10 77 25 Q72 16 60 17 Q48 16 43 25 Z" fill={hair} />
        )}
        <circle cx="54" cy="28" r="2.6" fill={INK} />
        <circle cx="66" cy="28" r="2.6" fill={INK} />
        <circle cx="50" cy="34" r="3" fill={CHEEK} opacity="0.6" />
        <circle cx="70" cy="34" r="3" fill={CHEEK} opacity="0.6" />
        {mouthOpen ? (
          <ellipse cx="60" cy="36" rx="3.5" ry="3" fill={INK} />
        ) : (
          <path d="M55 35 Q60 39 65 35" stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" />
        )}
      </g>
    </g>
  )
}

/** Flecha gruesa que señala hacia abajo (para "he", "she", "they"). */
export function PointerArrow({ x, y, color = '#ff5d8f' }: { x: number; y: number; color?: string }) {
  return (
    <path
      d={`M${x - 6} ${y - 14} H${x + 6} V${y - 4} H${x + 12} L${x} ${y + 8} L${x - 12} ${y - 4} H${x - 6} Z`}
      fill={color}
      stroke="#fff"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  )
}
