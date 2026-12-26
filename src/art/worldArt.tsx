import type { ReactNode } from 'react'
import { Bust, Kid, PointerArrow } from './people.tsx'
import { INK, SKIN, SKIN_SHADE } from './poses.ts'

/** Ilustraciones de Family, Food, My Body, Actions y Pronouns (viewBox 120×120). */

const BG = (color: string) => <circle cx="60" cy="60" r="56" fill={color} />

// ---------------------------------------------------------------------------
// Family
// ---------------------------------------------------------------------------
const familyArt: Record<string, ReactNode> = {
  mom: (
    <g>
      {BG('#ffe3d3')}
      <Bust hair="long" hairColor="#8a4b2a" shirt="#ff6f91" />
    </g>
  ),
  dad: (
    <g>
      {BG('#dff1ff')}
      <Bust hair="short" hairColor="#3b2a20" shirt="#3a86ff" mustache />
    </g>
  ),
  baby: (
    <g>
      {BG('#fff4c9')}
      <Bust hair="curl" hairColor="#c98a4b" shirt="#ffd23f" scale={0.85} pacifier />
    </g>
  ),
  brother: (
    <g>
      {BG('#e3f8e0')}
      <Bust hair="spiky" hairColor="#5a3a22" shirt="#3fbf4f" scale={0.9} />
    </g>
  ),
  sister: (
    <g>
      {BG('#f3e6ff')}
      <Bust hair="pigtails" hairColor="#d9822b" shirt="#b06ee0" scale={0.9} />
    </g>
  ),
  grandma: (
    <g>
      {BG('#ffeef4')}
      <Bust hair="bun" hairColor="#c9ccd6" shirt="#e05a8a" glasses />
    </g>
  ),
  grandpa: (
    <g>
      {BG('#eef0f4')}
      <Bust hair="balding" hairColor="#d6d8de" shirt="#8a6d4b" glasses mustache />
    </g>
  ),
}

// ---------------------------------------------------------------------------
// Food (con carita, como el resto de la app)
// ---------------------------------------------------------------------------
function Smile({ cx, cy, s = 1 }: { cx: number; cy: number; s?: number }) {
  return (
    <g>
      <circle cx={cx - 8 * s} cy={cy} r={3.5 * s} fill={INK} />
      <circle cx={cx + 8 * s} cy={cy} r={3.5 * s} fill={INK} />
      <path
        d={`M${cx - 6 * s} ${cy + 7 * s} Q${cx} ${cy + 13 * s} ${cx + 6 * s} ${cy + 7 * s}`}
        stroke={INK}
        strokeWidth={3 * s}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  )
}

const foodArt: Record<string, ReactNode> = {
  apple: (
    <g>
      <path d="M60 26 Q63 14 72 10" stroke="#8a5a36" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M63 20 Q78 8 86 20 Q74 28 63 20 Z" fill="#3fbf4f" />
      <path
        d="M60 32 C42 18 12 28 16 62 C20 94 40 112 60 104 C80 112 100 94 104 62 C108 28 78 18 60 32 Z"
        fill="#ef3e4a"
      />
      <ellipse cx="36" cy="52" rx="7" ry="12" fill="#fff" opacity="0.35" transform="rotate(20 36 52)" />
      <Smile cx={60} cy={66} />
    </g>
  ),
  banana: (
    <g>
      <path
        d="M18 34 Q24 98 98 96 Q106 90 100 84 Q46 86 34 30 Q26 24 18 34 Z"
        fill="#ffd23f"
        stroke="#e0a800"
        strokeWidth="3"
      />
      <path d="M18 34 L14 26 L24 24 Z" fill="#7a5a2a" />
      <path d="M98 96 L106 98 L102 88 Z" fill="#7a5a2a" />
      <Smile cx={52} cy={76} s={0.8} />
    </g>
  ),
  milk: (
    <g>
      <path
        d="M34 36 L60 14 L86 36 Z"
        fill="#dfe8f3"
        stroke="#9fb4cc"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <rect x="34" y="36" width="52" height="72" rx="6" fill="#fff" stroke="#9fb4cc" strokeWidth="3" />
      <rect x="34" y="52" width="52" height="22" fill="#4cc9f0" />
      <path
        d="M44 63 Q48 56 52 63 Q56 70 60 63 Q64 56 68 63 Q72 70 76 63"
        stroke="#fff"
        strokeWidth="3"
        fill="none"
      />
      <Smile cx={60} cy={88} s={0.8} />
    </g>
  ),
  bread: (
    <g>
      <path
        d="M24 56 Q14 26 46 24 Q60 16 74 24 Q106 26 96 56 L94 100 Q94 106 88 106 H32 Q26 106 26 100 Z"
        fill="#e0a25a"
      />
      <path d="M32 58 Q24 34 48 32 Q60 26 72 32 Q96 34 88 58 L87 96 H33 Z" fill="#ffe2ad" />
      <Smile cx={60} cy={66} />
    </g>
  ),
  egg: (
    <g>
      <path
        d="M20 66 Q12 40 38 34 Q50 14 72 26 Q102 26 102 56 Q110 84 82 94 Q60 108 40 94 Q14 90 20 66 Z"
        fill="#fff"
        stroke="#e3e6ee"
        strokeWidth="3"
      />
      <circle cx="60" cy="62" r="22" fill="#ffc21a" />
      <ellipse cx="53" cy="54" rx="6" ry="4" fill="#fff" opacity="0.6" />
      <Smile cx={60} cy={62} s={0.75} />
    </g>
  ),
  cheese: (
    <g>
      <path
        d="M14 84 L84 30 Q104 40 106 62 L106 98 L14 98 Z"
        fill="#ffd23f"
        stroke="#e8b400"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M14 84 L106 62 L106 98 L14 98 Z" fill="#ffc21a" />
      <circle cx="36" cy="88" r="5" fill="#e8b400" />
      <circle cx="94" cy="76" r="4" fill="#e8b400" />
      <circle cx="80" cy="44" r="4" fill="#e8b400" />
      <Smile cx={66} cy={80} s={0.8} />
    </g>
  ),
  cake: (
    <g>
      <rect x="56" y="10" width="8" height="20" rx="3" fill="#4cc9f0" />
      <path d="M60 2 Q66 8 60 12 Q54 8 60 2 Z" fill="#ff8c1a" />
      <rect x="20" y="30" width="80" height="76" rx="12" fill="#ffd9e6" />
      <path
        d="M20 46 Q30 58 40 46 Q50 58 60 46 Q70 58 80 46 Q90 58 100 46 V40 Q100 30 88 30 H32 Q20 30 20 40 Z"
        fill="#ff7eb6"
      />
      <rect x="20" y="78" width="80" height="8" fill="#ff7eb6" />
      <Smile cx={60} cy={62} s={0.8} />
    </g>
  ),
  water: (
    <g>
      <path
        d="M28 20 H92 L84 106 Q84 110 78 110 H42 Q36 110 36 106 Z"
        fill="#eaf8ff"
        stroke="#9fd0ef"
        strokeWidth="3"
      />
      <path d="M32 46 H88 L84 106 Q84 108 78 108 H42 Q36 108 36 106 Z" fill="#7fd3ff" />
      <path d="M38 46 Q50 40 60 46 Q70 52 82 46" stroke="#fff" strokeWidth="3" fill="none" />
      <Smile cx={60} cy={76} s={0.8} />
    </g>
  ),
}

// ---------------------------------------------------------------------------
// My Body: primeros planos con la parte resaltada
// ---------------------------------------------------------------------------
const GLOW = '#ffd23f'

function FaceCloseUp({ highlight }: { highlight?: 'head' | 'eyes' | 'nose' | 'mouth' | 'ears' }) {
  const ring = (cx: number, cy: number, rx: number, ry = rx) => (
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={GLOW} strokeWidth="6" opacity="0.95" />
  )
  return (
    <g>
      {highlight === 'head' && <circle cx="60" cy="62" r="52" fill={GLOW} opacity="0.55" />}
      <circle cx="20" cy="64" r="11" fill={SKIN} />
      <circle cx="100" cy="64" r="11" fill={SKIN} />
      <circle cx="20" cy="64" r="5" fill={SKIN_SHADE} />
      <circle cx="100" cy="64" r="5" fill={SKIN_SHADE} />
      <circle cx="60" cy="62" r="42" fill={SKIN} />
      <path d="M18 54 Q16 14 60 14 Q104 14 102 54 Q92 30 60 32 Q28 30 18 54 Z" fill="#6b3e1e" />
      <ellipse cx="44" cy="58" rx="7" ry="8" fill="#fff" />
      <ellipse cx="76" cy="58" rx="7" ry="8" fill="#fff" />
      <circle cx="45" cy="59" r="4.5" fill={INK} />
      <circle cx="77" cy="59" r="4.5" fill={INK} />
      <path d="M60 64 Q54 76 60 78 Q66 78 64 74" fill={SKIN_SHADE} />
      <path d="M46 88 Q60 100 74 88 Q60 92 46 88 Z" fill="#d84a5f" stroke="#b8384c" strokeWidth="2" />
      {highlight === 'eyes' && (
        <>
          {ring(44, 58, 13)}
          {ring(76, 58, 13)}
        </>
      )}
      {highlight === 'nose' && ring(60, 72, 11)}
      {highlight === 'mouth' && ring(60, 91, 20, 11)}
      {highlight === 'ears' && (
        <>
          {ring(20, 64, 15)}
          {ring(100, 64, 15)}
        </>
      )}
    </g>
  )
}

function Hand({ x, flip = false }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 0) ${flip ? 'scale(-1 1)' : ''}`}>
      <path
        d="M-16 104 L-18 64 Q-22 40 -16 40 Q-11 40 -10 60 L-10 30 Q-10 22 -4 22 Q2 22 2 30 L2 56 L3 26 Q3 18 9 18 Q15 18 15 26 L14 58 L16 34 Q16 28 22 28 Q27 28 27 34 L26 74 L32 60 Q36 52 42 56 Q46 60 40 70 L24 100 Q20 106 12 106 Z"
        fill={SKIN}
        stroke={SKIN_SHADE}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </g>
  )
}

const bodyArt: Record<string, ReactNode> = {
  head: <FaceCloseUp highlight="head" />,
  eyes: <FaceCloseUp highlight="eyes" />,
  nose: <FaceCloseUp highlight="nose" />,
  mouth: <FaceCloseUp highlight="mouth" />,
  ears: <FaceCloseUp highlight="ears" />,
  hands: (
    <g>
      {BG('#fff4c9')}
      <Hand x={38} flip />
      <Hand x={82} />
    </g>
  ),
  feet: (
    <g>
      {BG('#e3f8e0')}
      {[38, 82].map((x, i) => (
        <g key={x} transform={`translate(${x} 0) ${i === 0 ? 'scale(-1 1)' : ''}`}>
          <path
            d="M-12 30 Q-16 70 -14 92 Q-12 108 4 108 Q18 108 16 92 Q14 60 10 30 Q0 22 -12 30 Z"
            fill={SKIN}
            stroke={SKIN_SHADE}
            strokeWidth="2.5"
          />
          {[-10, -3, 3, 8, 12].map((tx, j) => (
            <circle
              key={tx}
              cx={tx}
              cy={30 - (j === 0 ? 2 : 0)}
              r={j === 0 ? 5.5 : 4}
              fill={SKIN}
              stroke={SKIN_SHADE}
              strokeWidth="2"
            />
          ))}
        </g>
      ))}
    </g>
  ),
  tummy: (
    <g>
      {BG('#dff1ff')}
      <path d="M30 120 Q24 70 36 40 Q60 28 84 40 Q96 70 90 120 Z" fill={SKIN} />
      <path d="M30 40 Q60 26 90 40 L94 54 Q60 44 26 54 Z" fill="#4cc9f0" />
      <circle cx="60" cy="84" r="22" fill={GLOW} opacity="0.5" />
      <path d="M57 84 Q60 80 63 84 Q60 88 57 84 Z" fill={SKIN_SHADE} stroke="#d99a66" strokeWidth="2" />
    </g>
  ),
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------
const motionLines = (x: number, y: number) => (
  <g stroke="#9fb4cc" strokeWidth="3" strokeLinecap="round">
    <path d={`M${x - 14} ${y} H${x - 4}`} />
    <path d={`M${x + 4} ${y} H${x + 14}`} />
  </g>
)

const note = (x: number, y: number, color: string) => (
  <g fill={color}>
    <ellipse cx={x} cy={y} rx="5" ry="4" />
    <rect x={x + 3.5} y={y - 16} width="3" height="16" />
    <path d={`M${x + 6} ${y - 16} q8 3 6 10 q-2 -5 -6 -4 Z`} />
  </g>
)

const actionsArt: Record<string, ReactNode> = {
  jump: (
    <g>
      {BG('#e3f8e0')}
      <Kid pose="jump" shirt="#ff8c1a" />
      <ellipse cx="60" cy="114" rx="22" ry="4" fill="#000" opacity="0.12" />
      {motionLines(60, 110)}
    </g>
  ),
  run: (
    <g>
      {BG('#fff4c9')}
      <Kid pose="run" shirt="#ef3e4a" />
      <g stroke="#9fb4cc" strokeWidth="3" strokeLinecap="round">
        <path d="M10 50 H26" />
        <path d="M6 64 H24" />
        <path d="M12 78 H28" />
      </g>
    </g>
  ),
  clap: (
    <g>
      {BG('#f3e6ff')}
      <Kid pose="clap" shirt="#8e4bd6" mouthOpen />
      <g stroke="#ffb703" strokeWidth="3" strokeLinecap="round">
        <path d="M60 40 V32" />
        <path d="M48 46 L42 40" />
        <path d="M72 46 L78 40" />
      </g>
    </g>
  ),
  sit: (
    <g>
      {BG('#dff1ff')}
      <rect x="34" y="84" width="52" height="10" rx="4" fill="#c47f37" />
      <rect x="38" y="94" width="6" height="20" fill="#a0662f" />
      <rect x="76" y="94" width="6" height="20" fill="#a0662f" />
      <Kid pose="stand" shirt="#3fbf4f" transform="translate(0 4)" />
      {/* Muslos horizontales sobre el banco */}
      <rect x="48" y="80" width="30" height="10" rx="5" fill="#3a56a8" />
    </g>
  ),
  sleep: (
    <g>
      {BG('#2e3a6e')}
      <path d="M92 18 A12 12 0 1 0 104 32 A9 9 0 1 1 92 18 Z" fill="#ffd23f" />
      <rect x="10" y="74" width="100" height="22" rx="8" fill="#c47f37" />
      <ellipse cx="30" cy="70" rx="18" ry="10" fill="#fff" />
      <circle cx="32" cy="58" r="15" fill={SKIN} />
      <path d="M17 56 Q18 42 32 42 Q46 42 47 56 Q40 48 32 49 Q22 49 17 56 Z" fill="#6b3e1e" />
      <path
        d="M25 60 Q28 63 31 60 M35 60 Q38 63 41 60"
        stroke={INK}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M44 64 Q76 48 106 66 L106 78 H44 Z" fill="#4cc9f0" />
      <text x="58" y="40" fontSize="16" fontWeight="700" fill="#fff">
        Z
      </text>
      <text x="70" y="28" fontSize="12" fontWeight="700" fill="#fff">
        z
      </text>
    </g>
  ),
  eat: (
    <g>
      {BG('#ffe3d3')}
      <Kid pose="eat" shirt="#4cc9f0" mouthOpen />
      <g transform="translate(64 34) scale(0.16)">
        <path
          d="M60 32 C42 18 12 28 16 62 C20 94 40 112 60 104 C80 112 100 94 104 62 C108 28 78 18 60 32 Z"
          fill="#ef3e4a"
        />
      </g>
    </g>
  ),
  dance: (
    <g>
      {BG('#ffeef4')}
      <Kid pose="dance" shirt="#ff7eb6" girl hair="#d9822b" />
      {note(20, 40, '#8e4bd6')}
      {note(96, 30, '#3a86ff')}
    </g>
  ),
  wave: (
    <g>
      {BG('#e3f8e0')}
      <Kid pose="wave" shirt="#ffd23f" />
      <g stroke="#9fb4cc" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M96 14 Q102 22 96 30" />
        <path d="M102 10 Q110 22 102 34" />
      </g>
    </g>
  ),
}

// ---------------------------------------------------------------------------
// Pronouns
// ---------------------------------------------------------------------------
const ME_STAR = (x: number, y: number) => (
  <path
    d={`M${x} ${y - 9} L${x + 2.6} ${y - 2.8} L${x + 9} ${y - 2.8} L${x + 3.8} ${y + 1.4} L${x + 5.6} ${y + 8} L${x} ${y + 4} L${x - 5.6} ${y + 8} L${x - 3.8} ${y + 1.4} L${x - 9} ${y - 2.8} L${x - 2.6} ${y - 2.8} Z`}
    fill="#ffd23f"
    stroke="#e0a800"
    strokeWidth="1.5"
  />
)

const pronounsArt: Record<string, ReactNode> = {
  // I: el niño se señala a sí mismo (estrella = "yo").
  i: (
    <g>
      {BG('#fff4c9')}
      <Kid pose="pointSelf" shirt="#3fbf4f" />
      {ME_STAR(60, 4)}
    </g>
  ),
  // You: el niño te señala a ti (la flecha sale de la pantalla).
  you: (
    <g>
      {BG('#dff1ff')}
      <Kid pose="pointOut" shirt="#ff8c1a" transform="translate(-12 0)" />
      <path d="M90 48 L110 48" stroke="#ff5d8f" strokeWidth="5" strokeLinecap="round" />
      <path
        d="M104 40 L114 48 L104 56"
        stroke="#ff5d8f"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  ),
  he: (
    <g>
      {BG('#e3f8e0')}
      <Kid shirt="#3a86ff" transform="translate(0 6)" />
      <PointerArrow x={60} y={8} />
    </g>
  ),
  she: (
    <g>
      {BG('#ffeef4')}
      <Kid shirt="#ff7eb6" girl hair="#d9822b" transform="translate(0 6)" />
      <PointerArrow x={60} y={8} />
    </g>
  ),
  // We: yo (estrella) y mi amiga, de la mano.
  we: (
    <g>
      {BG('#f3e6ff')}
      <Kid pose="holdRight" shirt="#3fbf4f" transform="translate(-22 6) scale(1)" />
      <Kid pose="holdLeft" shirt="#ff7eb6" girl hair="#3b2a20" transform="translate(22 6)" />
      {ME_STAR(38, 8)}
    </g>
  ),
  // They: un grupo allá lejos, señalado desde un lado.
  they: (
    <g>
      {BG('#fff4c9')}
      <ellipse cx="66" cy="104" rx="44" ry="6" fill="#000" opacity="0.08" />
      <Kid shirt="#ef3e4a" transform="translate(30 36) scale(0.6)" />
      <Kid shirt="#8e4bd6" girl hair="#6b3e1e" transform="translate(52 34) scale(0.6)" />
      <Kid shirt="#4cc9f0" hair="#2b2d42" transform="translate(74 36) scale(0.6)" />
      <path d="M8 60 H28" stroke="#ff5d8f" strokeWidth="5" strokeLinecap="round" />
      <path
        d="M22 52 L32 60 L22 68"
        stroke="#ff5d8f"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  ),
}

const ART: Record<string, Record<string, ReactNode>> = {
  family: familyArt,
  food: foodArt,
  body: bodyArt,
  actions: actionsArt,
  pronouns: pronounsArt,
}

/** Dibujo de una palabra de estos mundos; `fallback` si aún no tiene. */
export function WorldArt({
  worldId,
  wordId,
  fallback,
}: {
  worldId: string
  wordId: string
  fallback: ReactNode
}) {
  return <>{ART[worldId]?.[wordId] ?? fallback}</>
}
