/** Avatares disponibles para los perfiles (ids válidos en la BD: ^[a-z0-9_-]+$). */
export const AVATARS = ['fox', 'cat', 'bear', 'bunny', 'panda', 'frog', 'lion', 'pig'] as const
export type AvatarId = (typeof AVATARS)[number]

export function isAvatarId(value: string): value is AvatarId {
  return (AVATARS as readonly string[]).includes(value)
}

/**
 * Íconos de la contraseña de dibujos. El niño toca 3 en orden.
 * Los ids coinciden con la validación de la BD (^[a-z]{2,12}$).
 */
export const PICTURE_ICONS = [
  { id: 'dog', emoji: '🐶', name: 'dog' },
  { id: 'apple', emoji: '🍎', name: 'apple' },
  { id: 'star', emoji: '⭐', name: 'star' },
  { id: 'car', emoji: '🚗', name: 'car' },
  { id: 'fish', emoji: '🐟', name: 'fish' },
  { id: 'ball', emoji: '⚽', name: 'ball' },
  { id: 'sun', emoji: '☀️', name: 'sun' },
  { id: 'heart', emoji: '❤️', name: 'heart' },
  { id: 'moon', emoji: '🌙', name: 'moon' },
] as const

export type PictureIconId = (typeof PICTURE_ICONS)[number]['id']
export const PICTURE_PASSWORD_LENGTH = 3

/** Años de nacimiento ofrecidos: niños de 2 a 9 años. */
export function birthYearOptions(now = new Date()): number[] {
  const year = now.getFullYear()
  return Array.from({ length: 8 }, (_, i) => year - 2 - i)
}

export const NICKNAME_MAX = 20

/** Devuelve un mensaje de error para el adulto, o null si el apodo es válido. */
export function validateNickname(raw: string): string | null {
  const nickname = raw.trim()
  if (nickname.length === 0) return 'Please enter a name.'
  if (nickname.length > NICKNAME_MAX) return `Use ${NICKNAME_MAX} characters or less.`
  return null
}

/** Opciones de tiempo de juego por día (minutos). Para 3-8 años, poco y seguido. */
export const DAILY_LIMITS = [10, 15, 20, 30, 45, 60] as const
