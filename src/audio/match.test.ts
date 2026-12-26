import { describe, expect, it } from 'vitest'
import { editDistance, normalize, saidWord } from './match.ts'
import { colorsWorld } from '../content/worlds/colors.ts'
import { helloWorld } from '../content/worlds/hello.ts'

const word = (id: string) => [...colorsWorld.words, ...helloWorld.words].find((w) => w.id === id)!

describe('reconocimiento generoso', () => {
  it('normaliza texto', () => {
    expect(normalize('  Red!! ')).toBe('red')
    expect(normalize('Thank-you.')).toBe('thank you')
  })

  it('distancia de edición', () => {
    expect(editDistance('yellow', 'yelow')).toBe(1)
    expect(editDistance('blue', 'blue')).toBe(0)
  })

  it('acepta la palabra exacta, dentro de una frase o con variantes', () => {
    expect(saidWord(['red'], word('red'))).toBe(true)
    expect(saidWord(["it's red"], word('red'))).toBe(true)
    expect(saidWord(['read'], word('red'))).toBe(true)
    expect(saidWord(['thankyou'], word('thank-you'))).toBe(true)
    expect(saidWord(['thanks'], word('thank-you'))).toBe(true)
    expect(saidWord(['bye bye'], word('bye'))).toBe(true)
    expect(saidWord(['yelow'], word('yellow'))).toBe(true)
  })

  it('revisa todas las alternativas del reconocedor', () => {
    expect(saidWord(['bread', 'bed', 'red'], word('red'))).toBe(true)
  })

  it('rechaza otra palabra', () => {
    expect(saidWord(['blue'], word('red'))).toBe(false)
    expect(saidWord(['green'], word('yellow'))).toBe(false)
    expect(saidWord([''], word('no'))).toBe(false)
    expect(saidWord(['yes'], word('no'))).toBe(false)
  })
})
