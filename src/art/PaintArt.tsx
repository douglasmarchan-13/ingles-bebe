import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import type { PaintPicture } from '../engine/rounds.ts'
import { INK } from './poses.ts'

/**
 * Siluetas para pintar. La zona "pintable" recibe el color elegido; el resto
 * (ojos, contorno) queda igual. Blanco = sin pintar todavía.
 */

const UNPAINTED = '#ffffff'
const OUTLINE = { stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round' as const }

function pictureParts(picture: PaintPicture): { body: ReactNode; extra?: ReactNode } {
  switch (picture) {
    case 'fish':
      return {
        body: <path d="M14 60 Q40 24 78 40 L104 24 L100 60 L104 96 L78 80 Q40 96 14 60 Z" />,
        extra: (
          <>
            <circle cx="38" cy="54" r="5" fill={INK} />
            <path d="M58 46 Q66 60 58 74" fill="none" {...OUTLINE} />
          </>
        ),
      }
    case 'house':
      return {
        body: <path d="M18 56 L60 20 L102 56 L92 56 L92 104 L28 104 L28 56 Z" />,
        extra: (
          <>
            <rect x="50" y="72" width="20" height="32" rx="3" fill="#fff" {...OUTLINE} />
            <rect x="34" y="62" width="12" height="12" fill="#fff" {...OUTLINE} />
            <rect x="74" y="62" width="12" height="12" fill="#fff" {...OUTLINE} />
          </>
        ),
      }
    case 'balloon':
      return {
        body: (
          <path d="M60 10 C30 10 22 40 30 60 C38 80 54 88 60 90 C66 88 82 80 90 60 C98 40 90 10 60 10 Z" />
        ),
        extra: (
          <>
            <path d="M56 90 L64 90 L60 96 Z" fill={INK} />
            <path d="M60 96 Q52 104 62 110 Q70 116 60 120" fill="none" stroke={INK} strokeWidth="2.5" />
            <ellipse cx="46" cy="36" rx="6" ry="11" fill="#fff" opacity="0.5" transform="rotate(25 46 36)" />
          </>
        ),
      }
    case 'flower':
      return {
        body: (
          <g>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="60" cy="30" rx="15" ry="20" transform={`rotate(${a} 60 50)`} />
            ))}
          </g>
        ),
        extra: (
          <>
            <path d="M60 70 V114" stroke="#3fbf4f" strokeWidth="6" strokeLinecap="round" />
            <path d="M60 96 Q76 84 88 92 Q76 104 60 96 Z" fill="#3fbf4f" />
            <circle cx="60" cy="50" r="13" fill="#ffd23f" {...OUTLINE} />
          </>
        ),
      }
    case 'car':
      return {
        body: (
          <path d="M10 82 L12 64 Q14 58 22 56 L36 54 L48 36 Q52 32 58 32 L82 32 Q88 32 92 38 L100 54 L108 58 Q112 60 112 66 L112 82 Z" />
        ),
        extra: (
          <>
            <path d="M52 40 L58 38 L70 38 L70 54 L42 54 Z" fill="#dff1ff" {...OUTLINE} />
            <path d="M76 38 L84 38 L92 54 L76 54 Z" fill="#dff1ff" {...OUTLINE} />
            <circle cx="34" cy="84" r="12" fill={INK} />
            <circle cx="34" cy="84" r="5" fill="#c7d3e0" />
            <circle cx="88" cy="84" r="12" fill={INK} />
            <circle cx="88" cy="84" r="5" fill="#c7d3e0" />
          </>
        ),
      }
    case 'butterfly':
      return {
        body: (
          <g>
            <path d="M58 56 Q30 14 14 34 Q4 56 56 62 Z" />
            <path d="M62 56 Q90 14 106 34 Q116 56 64 62 Z" />
            <path d="M56 64 Q20 70 26 94 Q40 104 58 70 Z" />
            <path d="M64 64 Q100 70 94 94 Q80 104 62 70 Z" />
          </g>
        ),
        extra: (
          <>
            <rect x="55" y="40" width="10" height="56" rx="5" fill={INK} />
            <path
              d="M58 40 Q50 26 44 24 M62 40 Q70 26 76 24"
              stroke={INK}
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
          </>
        ),
      }
  }
}

export function PaintPictureArt({
  picture,
  color,
  size = 220,
  label,
}: {
  picture: PaintPicture
  color: string | null
  size?: number
  label?: string
}) {
  const { body, extra } = pictureParts(picture)
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={label ?? picture}>
      <motion.g
        animate={{ fill: color ?? UNPAINTED }}
        transition={{ duration: 0.5 }}
        style={{ fill: color ?? UNPAINTED }}
        {...OUTLINE}
      >
        {body}
      </motion.g>
      {extra}
    </svg>
  )
}
