/** Notas de la caja de música (escala pentatónica de Do: siempre suena bien). */
const NOTES = [523, 587, 659, 784, 880, 784, 659, 587]

/** Una frase de melodía por línea: una nota por palabra, subiendo y bajando. */
export function lineMelody(text: string, lineIndex: number): number[] {
  const count = Math.max(3, text.split(/\s+/).length)
  return Array.from({ length: count }, (_, i) => NOTES[(i + lineIndex * 2) % NOTES.length])
}
