import type { World } from '../types.ts'

const word = (id: string, text: string, sayAlso?: string[]) => ({ id, text, sayAlso })

export const familyWorld: World = {
  id: 'family',
  title: 'Family',
  emoji: '👨‍👩‍👦',
  minAge: 3,
  color: 'var(--world-family)',
  words: [
    word('mom', 'Mom', ['mommy', 'mum', 'mama', 'mam', 'mother']),
    word('dad', 'Dad', ['daddy', 'dead', 'dat', 'that', 'father']),
    word('baby', 'Baby', ['bebe', 'babe', 'bay be']),
    word('brother', 'Brother', ['bother', 'brothers', 'bro']),
    word('sister', 'Sister', ['sisters', 'cister', 'sis']),
    word('grandma', 'Grandma', ['grandmother', 'granny', 'grandmom', 'gramma', 'grandma s']),
    word('grandpa', 'Grandpa', ['grandfather', 'granddad', 'grampa', 'grandpas']),
  ],
  lessons: [
    {
      id: 'family-1',
      title: 'Mom, dad, baby',
      newWords: ['mom', 'dad', 'baby'],
      activities: [
        { type: 'intro', words: ['mom', 'dad', 'baby'] },
        { type: 'listen-tap', targets: ['dad', 'mom', 'baby'], choices: 2 },
        { type: 'drag-drop', targets: ['baby', 'mom'] },
        { type: 'say-it', words: ['mom', 'dad', 'baby'] },
      ],
    },
    {
      id: 'family-2',
      title: 'Brother and sister',
      newWords: ['brother', 'sister'],
      activities: [
        { type: 'intro', words: ['brother', 'sister'] },
        { type: 'listen-tap', targets: ['sister', 'brother', 'dad'], choices: 3 },
        { type: 'memory', pairs: ['brother', 'sister', 'baby'] },
        { type: 'say-it', words: ['brother', 'sister'] },
      ],
    },
    {
      id: 'family-3',
      title: 'Grandma and grandpa',
      newWords: ['grandma', 'grandpa'],
      activities: [
        { type: 'intro', words: ['grandma', 'grandpa'] },
        { type: 'listen-tap', targets: ['grandpa', 'grandma', 'mom'], choices: 3 },
        { type: 'song', song: 'my-family' },
        { type: 'say-it', words: ['grandma', 'grandpa'] },
      ],
    },
    {
      id: 'family-boss',
      title: 'Family party!',
      isBoss: true,
      newWords: [],
      activities: [
        { type: 'memory', pairs: ['mom', 'dad', 'grandma', 'sister'] },
        { type: 'listen-tap', targets: ['brother', 'grandpa', 'baby'], choices: 4 },
        { type: 'drag-drop', targets: ['grandma', 'dad'] },
        { type: 'say-it', words: ['mom', 'brother'] },
      ],
    },
  ],
}
