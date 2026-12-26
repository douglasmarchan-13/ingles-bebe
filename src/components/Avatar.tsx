import type { ReactNode } from 'react'

interface AvatarProps {
  avatar: string
  size?: number
  /** Nombre accesible; si se omite, el avatar es decorativo. */
  label?: string
}

const INK = '#2b2d42'

type Look = {
  head: string
  muzzle?: string
  ears: ReactNode
  extra?: ReactNode
  behind?: ReactNode
  /** El pato tiene pico en vez de nariz y boca. */
  beak?: boolean
}

/** Caritas de animales: avatares de perfil y dibujos del mundo Animals. */
const looks: Record<string, Look> = {
  fox: {
    head: '#ff8c42',
    muzzle: '#fff4e0',
    ears: (
      <>
        <path d="M22 38 L26 8 L46 26 Z" fill="#ff8c42" />
        <path d="M78 38 L74 8 L54 26 Z" fill="#ff8c42" />
        <path d="M27 30 L29 16 L39 26 Z" fill="#e06a1f" />
        <path d="M73 30 L71 16 L61 26 Z" fill="#e06a1f" />
      </>
    ),
  },
  cat: {
    head: '#a7b3c2',
    muzzle: '#e9eef3',
    ears: (
      <>
        <path d="M20 40 L22 12 L44 28 Z" fill="#a7b3c2" />
        <path d="M80 40 L78 12 L56 28 Z" fill="#a7b3c2" />
        <path d="M25 32 L26 19 L37 27 Z" fill="#ffb3c7" />
        <path d="M75 32 L74 19 L63 27 Z" fill="#ffb3c7" />
      </>
    ),
    extra: (
      <g stroke={INK} strokeWidth="1.6" strokeLinecap="round">
        <path d="M30 66 L16 63 M30 70 L16 72 M70 66 L84 63 M70 70 L84 72" />
      </g>
    ),
  },
  bear: {
    head: '#b07a4f',
    muzzle: '#e8c9a8',
    ears: (
      <>
        <circle cx="24" cy="30" r="11" fill="#b07a4f" />
        <circle cx="76" cy="30" r="11" fill="#b07a4f" />
        <circle cx="24" cy="30" r="5.5" fill="#8a5a36" />
        <circle cx="76" cy="30" r="5.5" fill="#8a5a36" />
      </>
    ),
  },
  bunny: {
    head: '#f7f3ef',
    muzzle: '#ffffff',
    ears: (
      <>
        <ellipse cx="36" cy="16" rx="8" ry="20" fill="#f7f3ef" />
        <ellipse cx="64" cy="16" rx="8" ry="20" fill="#f7f3ef" />
        <ellipse cx="36" cy="17" rx="4" ry="14" fill="#ffb3c7" />
        <ellipse cx="64" cy="17" rx="4" ry="14" fill="#ffb3c7" />
      </>
    ),
  },
  panda: {
    head: '#ffffff',
    ears: (
      <>
        <circle cx="24" cy="30" r="11" fill={INK} />
        <circle cx="76" cy="30" r="11" fill={INK} />
      </>
    ),
    extra: (
      <>
        <ellipse cx="37" cy="54" rx="9" ry="11" fill={INK} transform="rotate(-20 37 54)" />
        <ellipse cx="63" cy="54" rx="9" ry="11" fill={INK} transform="rotate(20 63 54)" />
      </>
    ),
  },
  frog: {
    head: '#6bd66b',
    ears: (
      <>
        <circle cx="32" cy="30" r="13" fill="#6bd66b" />
        <circle cx="68" cy="30" r="13" fill="#6bd66b" />
        <circle cx="32" cy="30" r="8" fill="#fff" />
        <circle cx="68" cy="30" r="8" fill="#fff" />
      </>
    ),
  },
  lion: {
    head: '#f4c542',
    muzzle: '#fff1c4',
    behind: <circle cx="50" cy="56" r="46" fill="#e0892b" />,
    ears: (
      <>
        <circle cx="25" cy="32" r="9" fill="#f4c542" />
        <circle cx="75" cy="32" r="9" fill="#f4c542" />
      </>
    ),
  },
  pig: {
    head: '#ffb3c7',
    ears: (
      <>
        <path d="M18 34 L26 12 L42 28 Z" fill="#ff8fb0" />
        <path d="M82 34 L74 12 L58 28 Z" fill="#ff8fb0" />
      </>
    ),
    extra: (
      <>
        <ellipse cx="50" cy="68" rx="12" ry="8" fill="#ff8fb0" />
        <ellipse cx="45" cy="68" rx="2.4" ry="3.2" fill={INK} />
        <ellipse cx="55" cy="68" rx="2.4" ry="3.2" fill={INK} />
      </>
    ),
  },
  dog: {
    head: '#d9a066',
    muzzle: '#f6e0c4',
    ears: (
      <>
        <ellipse cx="20" cy="50" rx="11" ry="22" fill="#8a5a36" transform="rotate(18 20 50)" />
        <ellipse cx="80" cy="50" rx="11" ry="22" fill="#8a5a36" transform="rotate(-18 80 50)" />
      </>
    ),
    extra: <ellipse cx="64" cy="44" rx="9" ry="8" fill="#8a5a36" opacity="0.5" />,
  },
  cow: {
    head: '#ffffff',
    muzzle: '#ffc2d4',
    behind: (
      <>
        <path d="M24 30 Q14 14 22 8 Q24 20 32 26 Z" fill="#e8d5a8" />
        <path d="M76 30 Q86 14 78 8 Q76 20 68 26 Z" fill="#e8d5a8" />
      </>
    ),
    ears: (
      <>
        <ellipse cx="14" cy="44" rx="12" ry="7" fill="#ffffff" stroke="#dfe6ee" strokeWidth="2" />
        <ellipse cx="86" cy="44" rx="12" ry="7" fill="#ffffff" stroke="#dfe6ee" strokeWidth="2" />
      </>
    ),
    extra: (
      <>
        <path d="M30 34 Q40 30 42 40 Q38 48 30 44 Z" fill={INK} />
        <path d="M66 40 Q74 34 80 44 Q76 52 68 48 Z" fill={INK} />
        <ellipse cx="44" cy="71" rx="2.6" ry="3.4" fill="#d6708f" />
        <ellipse cx="56" cy="71" rx="2.6" ry="3.4" fill="#d6708f" />
      </>
    ),
  },
  duck: {
    head: '#ffd23f',
    beak: true,
    ears: <path d="M48 22 Q52 10 58 18 Q54 16 52 24 Z" fill="#ffd23f" />,
  },
}

/** Alias: en el mundo Animals el conejo de los avatares se llama "rabbit". */
const ALIASES: Record<string, string> = { rabbit: 'bunny' }

/** Carita de animal para los perfiles de los niños (ilustración original). */
export function Avatar({ avatar, size = 96, label }: AvatarProps) {
  const wanted = ALIASES[avatar] ?? avatar
  const id = wanted in looks ? wanted : 'fox'
  const look = looks[id]
  const isFrog = id === 'frog'
  const isPig = id === 'pig'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {look.behind}
      {look.ears}
      <circle cx="50" cy="56" r="34" fill={look.head} />
      {look.muzzle && <ellipse cx="50" cy="70" rx="18" ry="13" fill={look.muzzle} />}
      {look.extra}

      {/* Ojos (la rana los tiene arriba) */}
      {isFrog ? (
        <>
          <circle cx="32" cy="30" r="4" fill={INK} />
          <circle cx="68" cy="30" r="4" fill={INK} />
        </>
      ) : (
        <>
          <circle cx="38" cy="54" r="4.5" fill={id === 'panda' ? '#fff' : INK} />
          <circle cx="62" cy="54" r="4.5" fill={id === 'panda' ? '#fff' : INK} />
          <circle cx="39.5" cy="52.5" r="1.6" fill={id === 'panda' ? INK : '#fff'} />
          <circle cx="63.5" cy="52.5" r="1.6" fill={id === 'panda' ? INK : '#fff'} />
        </>
      )}

      {/* Mejillas */}
      <circle cx="28" cy="66" r="5" fill="#ff6fa5" opacity="0.35" />
      <circle cx="72" cy="66" r="5" fill="#ff6fa5" opacity="0.35" />

      {/* Nariz y boca */}
      {look.beak && (
        <>
          <ellipse cx="50" cy="68" rx="16" ry="7" fill="#ff8c1a" />
          <path d="M36 68 Q50 72 64 68" stroke="#e06a1f" strokeWidth="2" fill="none" />
        </>
      )}
      {!isFrog && !isPig && !look.beak && (
        <ellipse cx="50" cy="64" rx="4.5" ry="3.4" fill={id === 'cat' || id === 'bunny' ? '#ff8fb0' : INK} />
      )}
      {!look.beak && (
        <path
          d={isFrog ? 'M32 66 Q50 82 68 66' : isPig ? 'M42 79 Q50 85 58 79' : 'M43 71 Q50 77 57 71'}
          stroke={INK}
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
        />
      )}
    </svg>
  )
}
