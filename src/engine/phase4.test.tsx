import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { worlds } from '../content/index.ts'
import { colorsWorld } from '../content/worlds/colors.ts'
import { bodyWorld } from '../content/worlds/body.ts'
import { sentencesWorld } from '../content/worlds/sentences.ts'
import { songs } from '../content/songs.ts'
import { sentenceTiles, validateWorlds } from '../content/validate.ts'
import { WordArt } from '../art/WordArt.tsx'
import { saidWord } from '../audio/match.ts'
import { buildRounds, knownWords, PAINT_PICTURES, roundWords, scrambled } from './rounds.ts'
import { seeded } from './random.ts'
import type { World } from '../content/types.ts'

describe('contenido de la Fase 4', () => {
  it('cada palabra de cada mundo tiene su dibujo (no la tarjeta de texto)', () => {
    for (const world of worlds) {
      for (const word of world.words) {
        const { container, unmount } = render(<WordArt worldId={world.id} word={word} />)
        const texts = [...container.querySelectorAll('text')].map((t) => t.textContent)
        expect(texts, `${world.id}/${word.id}`).not.toContain(word.text)
        unmount()
      }
    }
  })

  it('las canciones solo usan palabras de su mundo', () => {
    for (const song of songs) {
      const world = worlds.find((w) => w.id === song.worldId)!
      for (const line of song.lines)
        line.words.forEach((id) => expect(world.words.map((w) => w.id)).toContain(id))
    }
  })

  it('las fichas de una oración no llevan puntuación', () => {
    expect(sentenceTiles('Hello, mom!')).toEqual(['Hello', 'mom'])
    expect(sentenceTiles('I have two hands.')).toEqual(['I', 'have', 'two', 'hands'])
  })
})

describe('rondas de la Fase 4', () => {
  const paintLesson = colorsWorld.lessons.find((l) => l.id === 'colors-paint')!

  it('pintar: la paleta tiene el color pedido y solo colores conocidos', () => {
    const known = knownWords(colorsWorld, paintLesson)
    for (const seed of [1, 2, 3]) {
      const rounds = buildRounds(colorsWorld, paintLesson, seeded(seed)).filter((r) => r.kind === 'paint')
      expect(rounds.length).toBe(6)
      for (const r of rounds) {
        expect(r.palette).toContain(r.target)
        expect(r.palette).toHaveLength(4)
        r.palette.forEach((c) => expect(known).toContain(c))
        expect(PAINT_PICTURES).toContain(r.picture)
      }
    }
  })

  it('Simon Says en el cuerpo solo deja tocar partes ya enseñadas', () => {
    const lesson = bodyWorld.lessons[0]
    const rounds = buildRounds(bodyWorld, lesson, seeded(1)).filter((r) => r.kind === 'simon-says')
    expect(rounds).toHaveLength(3)
    for (const r of rounds) expect([...r.options].sort()).toEqual(['eyes', 'head', 'nose'])
  })

  it('armar oración: las fichas están desordenadas pero son las mismas palabras', () => {
    const rounds = sentencesWorld.lessons.flatMap((l) =>
      buildRounds(sentencesWorld, l, seeded(5)).filter((r) => r.kind === 'build-sentence'),
    )
    for (const r of rounds) {
      const answer = sentenceTiles(sentencesWorld.words.find((w) => w.id === r.target)!.text)
      expect([...r.tiles].sort()).toEqual([...answer].sort())
      expect(r.tiles).not.toEqual(answer)
    }
    expect(scrambled(['a'], seeded(1))).toEqual(['a'])
  })

  it('la canción no cuenta para el dominio de palabras', () => {
    expect(roundWords({ kind: 'song', song: 'my-family' })).toEqual([])
  })
})

describe('validador de la Fase 4', () => {
  const errorsFor = (world: World) => validateWorlds([...worlds.filter((w) => w.id !== world.id), world])

  it('pintar exige palabras con color', () => {
    const w = {
      ...bodyWorld,
      lessons: [
        { ...bodyWorld.lessons[0], activities: [{ type: 'paint' as const, targets: ['nose'] }] },
        ...bodyWorld.lessons.slice(1),
      ],
    }
    expect(errorsFor(w).some((e) => e.includes('paint necesita un color'))).toBe(true)
  })

  it('Simon Says exige una orden', () => {
    const words = bodyWorld.words.map((x) => (x.id === 'nose' ? { ...x, command: undefined } : x))
    expect(errorsFor({ ...bodyWorld, words }).some((e) => e.includes('simon-says necesita'))).toBe(true)
  })

  it('una canción desconocida o de otro mundo es un error', () => {
    const lessons = bodyWorld.lessons.map((l, i) =>
      i === 2 ? { ...l, activities: [...l.activities, { type: 'song' as const, song: 'yummy' }] } : l,
    )
    expect(errorsFor({ ...bodyWorld, lessons }).some((e) => e.includes('es de otro mundo'))).toBe(true)
  })

  it('la escena de una oración debe usar palabras de mundos anteriores', () => {
    const words = sentencesWorld.words.map((x) => (x.id === 'hello-mom' ? { ...x, scene: ['unicorn'] } : x))
    expect(
      errorsFor({ ...sentencesWorld, words }).some((e) => e.includes('no es de un mundo anterior')),
    ).toBe(true)
  })
})

describe('reconocer oraciones', () => {
  const sentence = sentencesWorld.words.find((w) => w.id === 'i-like-apples')!
  const dog = sentencesWorld.words.find((w) => w.id === 'i-see-a-dog')!

  it('acepta la oración con alguna palabra de menos', () => {
    expect(saidWord(['I like apple'], sentence)).toBe(true)
    expect(saidWord(['i see dog'], dog)).toBe(true)
  })

  it('no acepta una palabra suelta ni otra oración', () => {
    expect(saidWord(['apples'], sentence)).toBe(false)
    expect(saidWord(['I see a dog'], sentence)).toBe(false)
  })
})
