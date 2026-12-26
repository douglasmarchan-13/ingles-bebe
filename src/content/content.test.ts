import { describe, expect, it } from 'vitest'
import { worlds, upcomingWorlds } from './index.ts'
import { validateWorlds } from './validate.ts'
import type { World } from './types.ts'

describe('contenido', () => {
  it('es válido', () => {
    expect(
      validateWorlds(
        worlds,
        upcomingWorlds.map((w) => w.id),
      ),
    ).toEqual([])
  })

  it('detecta una palabra usada antes de enseñarse', () => {
    const broken: World = {
      ...worlds[0],
      lessons: [
        {
          id: 'x-1',
          title: 'x',
          isBoss: true,
          newWords: [],
          activities: [{ type: 'say-it', words: ['hello'] }],
        },
      ],
    }
    const errors = validateWorlds([broken])
    expect(errors.some((e) => e.includes('antes de enseñarla'))).toBe(true)
  })

  it('limita las palabras nuevas por lección', () => {
    const w = worlds[1]
    const broken: World = {
      ...w,
      lessons: [{ ...w.lessons[0], newWords: w.words.slice(0, 5).map((x) => x.id) }, ...w.lessons.slice(1)],
    }
    expect(validateWorlds([broken]).some((e) => e.includes('más de 4'))).toBe(true)
  })
})
