/**
 * Modelo de contenido. El contenido es *datos*, no código: agregar un mundo
 * nuevo = agregar un archivo en src/content/worlds/ y registrarlo en index.ts.
 *
 * Reglas de ids: minúsculas, números y guiones (coinciden con la base de datos).
 */

export type WordId = string

export interface Word {
  id: WordId
  /** Texto en inglés: lo que dice la voz y lo que se muestra como apoyo. */
  text: string
  /**
   * Otras transcripciones que el reconocimiento de voz puede devolver cuando
   * un niño dice la palabra bien (p. ej. "red" → "read").
   */
  sayAlso?: string[]
  /** Color real (solo palabras de colores): globos, pintura, etc. */
  color?: string
  /** Valor numérico (solo números): para contar objetos. */
  value?: number
  /** Sonido que hace (solo animales): "Moo!". */
  sound?: string
}

/** Tipos de minijuego. Cada uno tiene su componente en src/games. */
export type Activity =
  | { type: 'intro'; words: WordId[] }
  | { type: 'listen-tap'; targets: WordId[]; choices: 2 | 3 | 4 }
  | { type: 'say-it'; words: WordId[] }
  | { type: 'memory'; pairs: WordId[] }
  | { type: 'pop-balloons'; targets: WordId[] }
  /** Arrastra (o toca) el dibujo que se nombra hasta la canasta. */
  | { type: 'drag-drop'; targets: WordId[] }
  /** Pon N manzanas en la canasta, contando en voz alta (solo números). */
  | { type: 'count'; targets: WordId[] }
  /** "Who says moo?": escucha el sonido y toca el animal (solo animales). */
  | { type: 'animal-sound'; targets: WordId[]; choices: 2 | 3 | 4 }

export interface Lesson {
  id: string
  title: string
  /** Lección final del mundo: repasa todo y desbloquea el siguiente. */
  isBoss?: boolean
  /** 3–4 palabras nuevas como máximo por lección. */
  newWords: WordId[]
  activities: Activity[]
}

export interface World {
  id: string
  title: string
  emoji: string
  minAge: number
  /** Color temático del mundo (token de src/styles/tokens.css). */
  color: string
  words: Word[]
  lessons: Lesson[]
}

/**
 * Clave del audio pregrabado de una palabra: src/assets/audio/<world>/<word>.mp3
 * Si el archivo no existe, la app usa la voz del sistema.
 */
export const audioKey = (worldId: string, wordId: WordId) => `${worldId}/${wordId}`
