/** Colores de piel y poses del niño dibujado (ver people.tsx). */

export const INK = '#2b2d42'
export const SKIN = '#ffcf9e'
export const SKIN_SHADE = '#f0b684'
export const CHEEK = '#ff9db0'

export type P = [number, number]

export interface Pose {
  /** Manos izquierda y derecha (los hombros están en 50,50 y 70,50). */
  hands: [P, P]
  /** Pies (las caderas están en 54,80 y 66,80). */
  feet: [P, P]
  /** Rodillas opcionales (piernas dobladas). */
  knees?: [P, P]
  /** Codos opcionales (brazos doblados). */
  elbows?: [P, P]
  /** Desplazamiento vertical de todo el cuerpo (saltar). */
  lift?: number
}

export const POSES = {
  stand: {
    hands: [
      [42, 74],
      [78, 74],
    ],
    feet: [
      [52, 108],
      [68, 108],
    ],
  },
  jump: {
    hands: [
      [38, 26],
      [82, 26],
    ],
    feet: [
      [46, 104],
      [74, 104],
    ],
    knees: [
      [46, 94],
      [74, 94],
    ],
    lift: -10,
  },
  run: {
    hands: [
      [36, 64],
      [82, 46],
    ],
    elbows: [
      [42, 62],
      [80, 58],
    ],
    feet: [
      [38, 104],
      [82, 98],
    ],
    knees: [
      [48, 94],
      [76, 90],
    ],
  },
  clap: {
    hands: [
      [58, 56],
      [62, 56],
    ],
    elbows: [
      [42, 64],
      [78, 64],
    ],
    feet: [
      [52, 108],
      [68, 108],
    ],
  },
  eat: {
    hands: [
      [42, 74],
      [62, 40],
    ],
    elbows: [
      [42, 74],
      [76, 56],
    ],
    feet: [
      [52, 108],
      [68, 108],
    ],
  },
  dance: {
    hands: [
      [34, 34],
      [84, 62],
    ],
    elbows: [
      [40, 42],
      [80, 54],
    ],
    feet: [
      [46, 108],
      [74, 100],
    ],
    knees: [
      [50, 94],
      [72, 92],
    ],
  },
  wave: {
    hands: [
      [42, 74],
      [86, 22],
    ],
    elbows: [
      [42, 74],
      [84, 40],
    ],
    feet: [
      [52, 108],
      [68, 108],
    ],
  },
  pointSelf: {
    hands: [
      [42, 74],
      [58, 58],
    ],
    elbows: [
      [42, 74],
      [78, 64],
    ],
    feet: [
      [52, 108],
      [68, 108],
    ],
  },
  pointOut: {
    hands: [
      [42, 74],
      [96, 48],
    ],
    feet: [
      [52, 108],
      [68, 108],
    ],
  },
  holdLeft: {
    hands: [
      [30, 72],
      [78, 74],
    ],
    feet: [
      [52, 108],
      [68, 108],
    ],
  },
  holdRight: {
    hands: [
      [42, 74],
      [90, 72],
    ],
    feet: [
      [52, 108],
      [68, 108],
    ],
  },
} satisfies Record<string, Pose>

export type PoseName = keyof typeof POSES
