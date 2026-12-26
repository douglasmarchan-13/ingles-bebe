import type { World } from './types.ts'
import { helloWorld } from './worlds/hello.ts'
import { colorsWorld } from './worlds/colors.ts'
import { numbersWorld } from './worlds/numbers.ts'
import { animalsWorld } from './worlds/animals.ts'
import { shapesWorld } from './worlds/shapes.ts'

/** Mundos jugables, en orden. */
export const worlds: World[] = [helloWorld, colorsWorld, numbersWorld, animalsWorld, shapesWorld]

/**
 * Mundos planeados que aún no tienen lecciones. Se muestran bloqueados en el
 * mapa ("Coming soon") y ya existen en la base de datos.
 */
export const upcomingWorlds: Pick<World, 'id' | 'title' | 'emoji' | 'minAge'>[] = [
  { id: 'family', title: 'Family', emoji: '👨‍👩‍👦', minAge: 4 },
  { id: 'food', title: 'Food', emoji: '🍎', minAge: 4 },
  { id: 'body', title: 'My Body', emoji: '🦶', minAge: 4 },
  { id: 'actions', title: 'Actions', emoji: '🏃', minAge: 5 },
  { id: 'pronouns', title: 'Pronouns', emoji: '🙋', minAge: 5 },
  { id: 'sentences', title: 'Sentences', emoji: '🧩', minAge: 6 },
]

export type { World, Lesson, Word, Activity, WordId } from './types.ts'
