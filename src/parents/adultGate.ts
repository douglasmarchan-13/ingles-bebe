export interface GateChallenge {
  a: number
  b: number
  answer: number
}

/**
 * Pregunta para adultos: una multiplicación de un dígito por otro (de 3 a 9).
 * Un niño de 3 a 6 años no la resuelve, y no requiere saber leer inglés.
 */
export function makeChallenge(random: () => number = Math.random): GateChallenge {
  const pick = () => 3 + Math.floor(random() * 7)
  const a = pick()
  const b = pick()
  return { a, b, answer: a * b }
}

export function checkAnswer(challenge: GateChallenge, input: string): boolean {
  const value = Number.parseInt(input.trim(), 10)
  return Number.isFinite(value) && value === challenge.answer
}
