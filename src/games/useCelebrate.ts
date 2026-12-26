import { createContext, useContext } from 'react'
import type { MascotMood } from '../components/Mascot.tsx'

/**
 * Lo que la pantalla de lección ofrece a los minijuegos: cambiar la cara de
 * Pip y lanzar confeti. Así cada juego reacciona igual.
 */
export interface LessonStage {
  setPip: (mood: MascotMood) => void
  confetti: () => void
}

export const LessonStageContext = createContext<LessonStage>({
  setPip: () => {},
  confetti: () => {},
})

export function useLessonStage(): LessonStage {
  return useContext(LessonStageContext)
}
