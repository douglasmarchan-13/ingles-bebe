import type { ReactNode } from 'react'
import type { Word } from '../content/types.ts'
import { Avatar } from '../components/Avatar.tsx'
import { WorldArt } from './worldArt.tsx'
import { worlds } from '../content/index.ts'

/**
 * Ilustración de una palabra (SVG original). Cada mundo registra sus dibujos
 * aquí; si una palabra aún no tiene dibujo, se muestra una tarjeta con su texto.
 */

const INK = '#2b2d42'
const SKIN = '#ffcf9e'
const SKIN_DARK = '#e8a86f'

interface WordArtProps {
  worldId: string
  word: Word
  size?: number
}

export function WordArt({ worldId, word, size = 160 }: WordArtProps) {
  const art = artFor(worldId, word)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={word.text}
      style={{ overflow: 'visible' }}
    >
      {art ?? <Fallback text={word.text} />}
    </svg>
  )
}

function artFor(worldId: string, word: Word): ReactNode {
  switch (worldId) {
    case 'colors':
      return <PaintSplat color={word.color ?? '#ccc'} />
    case 'numbers':
      return word.value ? <NumberCard value={word.value} /> : null
    case 'animals':
      return <Avatar avatar={word.id} size={120} />
    case 'shapes':
      return shapeArt[word.id]
    case 'family':
    case 'food':
    case 'body':
    case 'actions':
    case 'pronouns':
      return <WorldArt worldId={worldId} wordId={word.id} fallback={<Fallback text={word.text} />} />
    case 'sentences':
      return word.scene ? <SceneArt scene={word.scene} /> : null
    default:
      return helloArt[word.id]
  }
}

/** Busca una palabra en cualquier mundo (para las escenas de las oraciones). */
function findWord(id: string): { worldId: string; word: Word } | null {
  for (const w of worlds) {
    const word = w.words.find((x) => x.id === id)
    if (word) return { worldId: w.id, word }
  }
  return null
}

/** Escena de una oración: los dibujos de sus palabras, juntos en una tarjeta. */
function SceneArt({ scene }: { scene: string[] }) {
  const parts = scene.map(findWord).filter((p) => p !== null)
  // Sin marco propio: la tarjeta donde se muestra ya lo tiene.
  const scale = parts.length > 2 ? 0.36 : 0.48
  const step = 120 / parts.length
  return (
    <g>
      {parts.map(({ worldId, word }, i) => {
        const cx = step * i + step / 2
        return (
          <g key={word.id} transform={`translate(${cx - 60 * scale} ${60 - 60 * scale}) scale(${scale})`}>
            {artFor(worldId, word) ?? <Fallback text={word.text} />}
          </g>
        )
      })}
    </g>
  )
}

const NUMBER_COLORS = [
  '#ef3e4a',
  '#ff8c1a',
  '#e0a800',
  '#3fbf4f',
  '#1b9ac9',
  '#8e4bd6',
  '#d63f7a',
  '#2f7de1',
  '#3a9d3a',
  '#e06a1f',
]

/** Número grande + la misma cantidad de puntos para contar con el dedo. */
function NumberCard({ value }: { value: number }) {
  const color = NUMBER_COLORS[(value - 1) % NUMBER_COLORS.length]
  const perRow = 5
  const rows = Math.ceil(value / perRow)
  return (
    <g>
      <rect x="4" y="4" width="112" height="112" rx="26" fill="#fff" stroke={color} strokeWidth="5" />
      <text x="60" y={rows > 1 ? 62 : 70} textAnchor="middle" fontSize="58" fontWeight="700" fill={color}>
        {value}
      </text>
      {Array.from({ length: value }, (_, i) => {
        const row = Math.floor(i / perRow)
        const inRow = Math.min(perRow, value - row * perRow)
        const col = i % perRow
        const x = 60 + (col - (inRow - 1) / 2) * 18
        const y = (rows > 1 ? 80 : 92) + row * 18
        return <circle key={i} cx={x} cy={y} r="6.5" fill={color} />
      })}
    </g>
  )
}

function Face({ cx = 60, cy = 64, dark = false }: { cx?: number; cy?: number; dark?: boolean }) {
  const c = dark ? '#fff' : INK
  return (
    <g>
      <circle cx={cx - 12} cy={cy} r="5" fill={c} />
      <circle cx={cx + 12} cy={cy} r="5" fill={c} />
      <path
        d={`M${cx - 10} ${cy + 12} Q${cx} ${cy + 22} ${cx + 10} ${cy + 12}`}
        stroke={c}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  )
}

const shapeArt: Record<string, ReactNode> = {
  circle: (
    <g>
      <circle cx="60" cy="60" r="50" fill="#4cc9f0" />
      <Face />
    </g>
  ),
  square: (
    <g>
      <rect x="14" y="14" width="92" height="92" rx="10" fill="#6bd66b" />
      <Face />
    </g>
  ),
  triangle: (
    <g>
      <path
        d="M60 8 L112 104 L8 104 Z"
        fill="#ffd23f"
        stroke="#e0a800"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <Face cy={72} />
    </g>
  ),
  star: (
    <g>
      <path
        d="M60 6 L74 42 L112 44 L82 68 L92 106 L60 84 L28 106 L38 68 L8 44 L46 42 Z"
        fill="#ff8c1a"
        stroke="#e06a1f"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <Face cy={58} />
    </g>
  ),
  heart: (
    <g>
      <path
        d="M60 108 C30 86 8 66 8 40 C8 22 22 10 38 10 C48 10 56 16 60 24 C64 16 72 10 82 10 C98 10 112 22 112 40 C112 66 90 86 60 108 Z"
        fill="#ff6fa5"
      />
      <Face cy={50} />
    </g>
  ),
}

function Fallback({ text }: { text: string }) {
  return (
    <>
      <rect x="6" y="6" width="108" height="108" rx="24" fill="#fff" stroke="#c7d3e0" strokeWidth="4" />
      <text x="60" y="68" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>
        {text}
      </text>
    </>
  )
}

/** Mancha de pintura con brillo y carita: así el color "cobra vida". */
function PaintSplat({ color }: { color: string }) {
  const isWhite = color.toLowerCase() === '#ffffff'
  const isDark = color.toLowerCase() === '#2b2d42'
  return (
    <g>
      <path
        d="M60 10 C74 8 80 22 92 20 C106 18 112 34 104 46 C98 56 112 62 108 76 C104 92 88 90 80 100
           C72 110 56 112 46 104 C36 96 22 102 14 90 C6 78 18 68 14 56 C10 42 4 30 18 22 C32 14 44 12 60 10 Z"
        fill={color}
        stroke={isWhite ? '#c7d3e0' : 'rgba(0,0,0,0.12)'}
        strokeWidth={isWhite ? 4 : 3}
      />
      <circle cx="102" cy="100" r="7" fill={color} stroke={isWhite ? '#c7d3e0' : 'none'} strokeWidth="3" />
      <circle cx="16" cy="104" r="5" fill={color} stroke={isWhite ? '#c7d3e0' : 'none'} strokeWidth="3" />
      <ellipse
        cx="40"
        cy="34"
        rx="12"
        ry="7"
        fill="#fff"
        opacity={isWhite ? 0 : 0.35}
        transform="rotate(-25 40 34)"
      />
      {/* Carita */}
      <circle cx="47" cy="58" r="5" fill={isDark ? '#fff' : INK} />
      <circle cx="73" cy="58" r="5" fill={isDark ? '#fff' : INK} />
      <path
        d="M48 72 Q60 84 72 72"
        stroke={isDark ? '#fff' : INK}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  )
}

function Hand({ x = 0, y = 0, rotate = 0 }: { x?: number; y?: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate} 60 70)`}>
      {/* Dedos */}
      {[34, 47, 60, 73].map((fx, i) => (
        <rect key={fx} x={fx} y={i === 0 || i === 3 ? 32 : 24} width="12" height="40" rx="6" fill={SKIN} />
      ))}
      {/* Pulgar */}
      <rect x="18" y="58" width="12" height="30" rx="6" fill={SKIN} transform="rotate(-40 24 73)" />
      {/* Palma */}
      <rect x="32" y="56" width="54" height="44" rx="18" fill={SKIN} />
      <path d="M44 84 Q58 92 74 84" stroke={SKIN_DARK} strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  )
}

function WaveLines({ color = INK }: { color?: string }) {
  return (
    <g stroke={color} strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.6">
      <path d="M96 30 Q104 40 98 52" />
      <path d="M104 22 Q116 38 108 58" />
      <path d="M22 30 Q14 40 20 52" />
    </g>
  )
}

const helloArt: Record<string, ReactNode> = {
  hello: (
    <g>
      {/* Día: "hello" es para llegar */}
      <circle cx="60" cy="60" r="58" fill="#fff3c4" />
      <circle cx="96" cy="22" r="14" fill="#ffd23f" />
      <g stroke="#ffd23f" strokeWidth="4" strokeLinecap="round">
        <path d="M96 0 V4 M118 22 H114 M111 7 L108 10 M81 7 L84 10" />
      </g>
      <Hand rotate={-12} />
      <WaveLines />
    </g>
  ),
  bye: (
    <g>
      {/* Noche: "bye-bye" es para irse */}
      <circle cx="60" cy="60" r="58" fill="#2f3a6b" />
      <circle cx="30" cy="96" r="2.5" fill="#fff" />
      <circle cx="96" cy="88" r="2" fill="#fff" />
      <path d="M100 8 A16 16 0 1 0 116 30 A12 12 0 1 1 100 8 Z" fill="#ffe27a" />
      <circle cx="18" cy="16" r="3" fill="#ffd23f" />
      <circle cx="30" cy="6" r="2" fill="#ffd23f" />
      <Hand rotate={14} />
      <WaveLines color="#c9b6ff" />
    </g>
  ),
  yes: (
    <g>
      <circle cx="60" cy="60" r="52" fill="#6bd66b" />
      <path
        d="M34 62 L52 80 L88 40"
        stroke="#fff"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
  ),
  no: (
    <g>
      <circle cx="60" cy="60" r="52" fill="#ff6fa5" />
      <path d="M40 40 L80 80 M80 40 L40 80" stroke="#fff" strokeWidth="14" strokeLinecap="round" />
    </g>
  ),
  please: (
    <g>
      {/* Manos juntas */}
      <path d="M58 104 L58 40 Q58 22 46 26 Q36 30 38 46 L42 96 Z" fill={SKIN} />
      <path d="M62 104 L62 40 Q62 22 74 26 Q84 30 82 46 L78 96 Z" fill={SKIN_DARK} />
      <rect x="36" y="96" width="48" height="16" rx="8" fill="#4cc9f0" />
      <g fill="#ffd23f">
        <path d="M20 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" />
        <path d="M98 20 l2.5 5.5 5.5 2.5 -5.5 2.5 -2.5 5.5 -2.5 -5.5 -5.5 -2.5 5.5 -2.5 Z" />
      </g>
    </g>
  ),
  'thank-you': (
    <g>
      {/* Regalo con corazón: dar las gracias */}
      <rect x="18" y="54" width="84" height="56" rx="8" fill="#ff6fa5" />
      <rect x="12" y="42" width="96" height="18" rx="6" fill="#ff8fb8" />
      <rect x="54" y="42" width="12" height="68" fill="#ffd23f" />
      <path d="M60 42 Q44 22 36 32 Q30 42 60 42 Q90 42 84 32 Q76 22 60 42 Z" fill="#ffd23f" />
      <path
        d="M60 86 C52 80 44 74 44 68 C44 63 50 61 54 63 C57 64 60 68 60 68 C60 68 63 64 66 63 C70 61 76 63 76 68 C76 74 68 80 60 86 Z"
        fill="#fff"
      />
    </g>
  ),
}
