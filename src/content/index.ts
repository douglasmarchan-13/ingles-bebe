import type { World } from './types.ts'
import { helloWorld } from './worlds/hello.ts'
import { colorsWorld } from './worlds/colors.ts'
import { numbersWorld } from './worlds/numbers.ts'
import { animalsWorld } from './worlds/animals.ts'
import { shapesWorld } from './worlds/shapes.ts'
import { familyWorld } from './worlds/family.ts'
import { foodWorld } from './worlds/food.ts'
import { bodyWorld } from './worlds/body.ts'
import { actionsWorld } from './worlds/actions.ts'
import { pronounsWorld } from './worlds/pronouns.ts'
import { sentencesWorld } from './worlds/sentences.ts'

/** Mundos jugables, en orden. */
export const worlds: World[] = [
  helloWorld,
  colorsWorld,
  numbersWorld,
  animalsWorld,
  shapesWorld,
  familyWorld,
  foodWorld,
  bodyWorld,
  actionsWorld,
  pronounsWorld,
  sentencesWorld,
]

/**
 * Mundos planeados que aún no tienen lecciones. Se muestran bloqueados en el
 * mapa ("Coming soon") y ya existen en la base de datos.
 */
export const upcomingWorlds: Pick<World, 'id' | 'title' | 'emoji' | 'minAge'>[] = []

export type { World, Lesson, Word, Activity, WordId } from './types.ts'
