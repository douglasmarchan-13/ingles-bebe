import type { World } from '../content/types.ts'
import type { Round } from '../engine/rounds.ts'

export interface GameResult {
  firstTry: boolean
  scored: boolean
}

export interface GameProps<K extends Round['kind']> {
  world: World
  round: Extract<Round, { kind: K }>
  /** Se llama una sola vez, cuando el niño completa la ronda. */
  onFinish: (result: GameResult) => void
}
