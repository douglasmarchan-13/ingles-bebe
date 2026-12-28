import { describe, expect, it } from 'vitest'
import { editDistance, normalize, saidWord, strictnessForWorld } from './match.ts'
import { worlds } from '../content/index.ts'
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

describe('niveles de exigencia', () => {
  const all = worlds.flatMap((w) => w.words.map((word) => ({ world: w, word })))
  const find = (id: string) => all.find((x) => x.word.id === id)!.word

  it('los primeros mundos son flexibles y la exigencia sube hacia el final', () => {
    expect(strictnessForWorld('hello')).toBe(3)
    expect(strictnessForWorld('family')).toBe(3)
    expect(strictnessForWorld('food')).toBe(4)
    expect(strictnessForWorld('sentences')).toBe(5)
    const levels = worlds.map((w) => strictnessForWorld(w.id))
    expect([...levels].sort()).toEqual(levels) // nunca baja
  })

  it('nivel 3 acepta pronunciaciones de niño pequeño', () => {
    expect(saidWord(['mon'], find('mom'), 3)).toBe(true)
    expect(saidWord(['wabbit'], find('rabbit'), 3)).toBe(true)
    expect(saidWord(['yelo'], find('yellow'), 3)).toBe(true)
    expect(saidWord(['bwue'], find('blue'), 3)).toBe(true)
    expect(saidWord(['tee'], find('three'), 3)).toBe(true)
    expect(saidWord(['pupple'], find('purple'), 3)).toBe(true)
    expect(saidWord(['pupe'], find('purple'), 3)).toBe(true)
    // El nivel 5 sigue siendo estricto con las mismas palabras.
    expect(saidWord(['mon'], find('mom'), 5)).toBe(false)
    expect(saidWord(['pupe'], find('purple'), 5)).toBe(false)
  })

  it('aun en el nivel 3 rechaza lo que no se parece en nada', () => {
    expect(saidWord(['banana'], find('red'), 3)).toBe(false)
    expect(saidWord(['hello'], find('dog'), 3)).toBe(false)
    expect(saidWord(['yes'], find('no'), 3)).toBe(false)
    expect(saidWord(['nine'], find('five'), 3)).toBe(false)
    expect(saidWord(['dog'], find('frog'), 3)).toBe(false)
    expect(saidWord(['grandpa'], find('grandma'), 3, worlds.find((w) => w.id === 'family')!.words)).toBe(
      false,
    )
  })

  it('en cada mundo, con su nivel, ninguna palabra pasa por otra del mismo mundo', () => {
    const confusions: string[] = []
    for (const w of worlds) {
      const level = strictnessForWorld(w.id)
      for (const target of w.words)
        for (const other of w.words)
          if (other.id !== target.id && saidWord([other.text], target, level, w.words))
            confusions.push(`${w.id}: "${other.text}" pasa por "${target.text}" (nivel ${level})`)
    }
    expect(confusions).toEqual([])
  })
})

describe('Ten', () => {
  const numbers = worlds.find((w) => w.id === 'numbers')!
  const ten = numbers.words.find((w) => w.id === 'ten')!
  const level = strictnessForWorld('numbers')

  it('acepta "ten" como lo puede escribir el reconocedor', () => {
    for (const heard of [
      'ten',
      'Ten.',
      '10',
      '10.',
      'tenth',
      '10th',
      'tell',
      'turn',
      'town',
      'tent',
      'then',
      'tin',
    ])
      expect(saidWord([heard], ten, level, numbers.words), heard).toBe(true)
  })

  it('no lo confunde con otros números', () => {
    for (const heard of ['two', 'one', 'nine', '2', '1'])
      expect(saidWord([heard], ten, level, numbers.words), heard).toBe(false)
  })
})
