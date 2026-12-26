import { describe, expect, it } from 'vitest'
import { checkAnswer, makeChallenge } from './adultGate.ts'

describe('candado para adultos', () => {
  it('usa factores de 3 a 9', () => {
    for (const r of [0, 0.5, 0.9999]) {
      const c = makeChallenge(() => r)
      expect(c.a).toBeGreaterThanOrEqual(3)
      expect(c.a).toBeLessThanOrEqual(9)
      expect(c.answer).toBe(c.a * c.b)
    }
  })

  it('acepta solo la respuesta correcta', () => {
    const c = { a: 7, b: 6, answer: 42 }
    expect(checkAnswer(c, '42')).toBe(true)
    expect(checkAnswer(c, ' 42 ')).toBe(true)
    expect(checkAnswer(c, '41')).toBe(false)
    expect(checkAnswer(c, '')).toBe(false)
    expect(checkAnswer(c, 'abc')).toBe(false)
  })
})
