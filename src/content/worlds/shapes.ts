import type { World } from '../types.ts'

const word = (id: string, text: string, sayAlso?: string[]) => ({ id, text, sayAlso })

export const shapesWorld: World = {
  id: 'shapes',
  title: 'Shapes',
  emoji: '🔺',
  minAge: 4,
  color: 'var(--world-shapes)',
  words: [
    word('circle', 'Circle', ['circus', 'circa', 'sercle']),
    word('square', 'Square', ['squares', 'scare', 'swear']),
    word('triangle', 'Triangle', ['try angle', 'triangles', 'tri angle']),
    // "star" también es un ícono de la contraseña de dibujos, pero son catálogos distintos.
    word('star', 'Star', ['stars', 'start', 'store']),
    word('heart', 'Heart', ['hard', 'heard', 'hurt', 'art']),
  ],
  lessons: [
    {
      id: 'shapes-1',
      title: 'Circle and square',
      newWords: ['circle', 'square'],
      activities: [
        { type: 'intro', words: ['circle', 'square'] },
        { type: 'listen-tap', targets: ['square', 'circle'], choices: 2 },
        { type: 'drag-drop', targets: ['circle', 'square'] },
        { type: 'say-it', words: ['circle', 'square'] },
      ],
    },
    {
      id: 'shapes-2',
      title: 'Triangle and star',
      newWords: ['triangle', 'star'],
      activities: [
        { type: 'intro', words: ['triangle', 'star'] },
        { type: 'pop-balloons', targets: ['star', 'triangle'] },
        { type: 'listen-tap', targets: ['triangle', 'star', 'circle'], choices: 3 },
        { type: 'say-it', words: ['triangle', 'star'] },
      ],
    },
    {
      id: 'shapes-3',
      title: 'Heart',
      newWords: ['heart'],
      activities: [
        { type: 'intro', words: ['heart'] },
        { type: 'drag-drop', targets: ['heart', 'star'] },
        { type: 'memory', pairs: ['heart', 'circle', 'triangle'] },
        { type: 'say-it', words: ['heart'] },
      ],
    },
    {
      id: 'shapes-boss',
      title: 'Shape party!',
      isBoss: true,
      newWords: [],
      activities: [
        { type: 'pop-balloons', targets: ['circle', 'heart'] },
        { type: 'memory', pairs: ['square', 'star', 'triangle', 'heart'] },
        { type: 'listen-tap', targets: ['star', 'square', 'circle', 'triangle'], choices: 4 },
        { type: 'say-it', words: ['star', 'heart'] },
      ],
    },
  ],
}
