import { create } from 'zustand'
import type { Lesson, World, WordId } from '../content/types.ts'

/**
 * Recompensas. Se *derivan* del progreso (lecciones terminadas y estrellas),
 * así son iguales en cualquier teléfono sin guardar nada extra:
 *  - Sticker: uno por lección aprobada (4 estrellas o más).
 *  - Ropa de Pip: se desbloquea al juntar estrellas.
 */

export interface Sticker {
  lessonId: string
  world: World
  /** Palabra que ilustra el sticker; null en los jefes (trofeo del mundo). */
  wordId: WordId | null
}

export function stickerFor(world: World, lesson: Lesson): Sticker {
  return { lessonId: lesson.id, world, wordId: lesson.isBoss ? null : (lesson.newWords[0] ?? null) }
}

export function allStickers(worlds: World[]): Sticker[] {
  return worlds.flatMap((w) => w.lessons.map((l) => stickerFor(w, l)))
}

export const ACCESSORIES = [
  { id: 'party-hat', name: 'Party hat', stars: 5 },
  { id: 'sunglasses', name: 'Sunglasses', stars: 16 },
  { id: 'bow-tie', name: 'Bow tie', stars: 30 },
  { id: 'crown', name: 'Crown', stars: 46 },
  { id: 'wizard-hat', name: 'Wizard hat', stars: 66 },
] as const

export type AccessoryId = (typeof ACCESSORIES)[number]['id']

export function unlockedAccessories(totalStars: number): AccessoryId[] {
  return ACCESSORIES.filter((a) => totalStars >= a.stars).map((a) => a.id)
}

/** Accesorios que se desbloquean al pasar de `before` a `after` estrellas. */
export function newAccessories(before: number, after: number): AccessoryId[] {
  return ACCESSORIES.filter((a) => before < a.stars && after >= a.stars).map((a) => a.id)
}

export function accessoryName(id: AccessoryId): string {
  return ACCESSORIES.find((a) => a.id === id)!.name
}

// ---------------------------------------------------------------------------
// Ropa elegida para Pip, por niño (se guarda en el teléfono).
// ---------------------------------------------------------------------------
const OUTFIT_KEY = 'le.outfits'

function readOutfits(): Record<string, AccessoryId | null> {
  try {
    return JSON.parse(localStorage.getItem(OUTFIT_KEY) ?? '{}')
  } catch {
    return {}
  }
}

interface OutfitState {
  outfits: Record<string, AccessoryId | null>
  wear: (childId: string, accessory: AccessoryId | null) => void
}

export const useOutfits = create<OutfitState>((set, get) => ({
  outfits: readOutfits(),
  wear: (childId, accessory) => {
    const outfits = { ...get().outfits, [childId]: accessory }
    localStorage.setItem(OUTFIT_KEY, JSON.stringify(outfits))
    set({ outfits })
  },
}))

/**
 * Lo que lleva puesto Pip para este niño. Si un accesorio dejó de estar
 * disponible (p. ej. progreso borrado), no se muestra.
 */
export function useOutfit(childId: string | undefined, totalStars: number): AccessoryId | null {
  const chosen = useOutfits((s) => (childId ? (s.outfits[childId] ?? null) : null))
  return chosen && unlockedAccessories(totalStars).includes(chosen) ? chosen : null
}
