import type { World } from '../types.ts'

const word = (id: string, text: string, value: number, sayAlso?: string[]) => ({ id, text, value, sayAlso })

export const numbersWorld: World = {
  id: 'numbers',
  title: 'Numbers',
  emoji: '🔢',
  minAge: 3,
  color: 'var(--world-numbers)',
  words: [
    word('one', 'One', 1, ['won', 'want', '1', 'juan']),
    word('two', 'Two', 2, ['to', 'too', 'tu', '2']),
    word('three', 'Three', 3, ['tree', 'free', 'tri', '3']),
    word('four', 'Four', 4, ['for', 'far', 'fo', '4']),
    word('five', 'Five', 5, ['fife', 'fight', 'fly', '5']),
    word('six', 'Six', 6, ['sex', 'sics', 'sticks', '6']),
    word('seven', 'Seven', 7, ['heaven', 'sevin', '7']),
    word('eight', 'Eight', 8, ['ate', 'eat', 'hey', '8']),
    word('nine', 'Nine', 9, ['nein', 'night', 'line', '9']),
    word('ten', 'Ten', 10, ['tan', 'then', 'tin', '10', 'tell', 'turn', 'town', 'tent', 'tenth', '10th']),
  ],
  lessons: [
    {
      id: 'numbers-1',
      title: 'One, two, three',
      newWords: ['one', 'two', 'three'],
      activities: [
        { type: 'intro', words: ['one', 'two', 'three'] },
        { type: 'listen-tap', targets: ['two', 'one', 'three'], choices: 2 },
        { type: 'count', targets: ['two', 'three'] },
        { type: 'say-it', words: ['one', 'two', 'three'] },
      ],
    },
    {
      id: 'numbers-2',
      title: 'Four and five',
      newWords: ['four', 'five'],
      activities: [
        { type: 'intro', words: ['four', 'five'] },
        { type: 'listen-tap', targets: ['four', 'five', 'three'], choices: 3 },
        { type: 'count', targets: ['four', 'five'] },
        { type: 'say-it', words: ['four', 'five'] },
      ],
    },
    {
      id: 'numbers-3',
      title: 'Six and seven',
      newWords: ['six', 'seven'],
      activities: [
        { type: 'intro', words: ['six', 'seven'] },
        { type: 'listen-tap', targets: ['seven', 'six', 'two'], choices: 3 },
        { type: 'memory', pairs: ['six', 'seven', 'four'] },
        { type: 'count', targets: ['six'] },
        { type: 'say-it', words: ['six', 'seven'] },
      ],
    },
    {
      id: 'numbers-4',
      title: 'Eight, nine, ten',
      newWords: ['eight', 'nine', 'ten'],
      activities: [
        { type: 'intro', words: ['eight', 'nine', 'ten'] },
        { type: 'listen-tap', targets: ['ten', 'eight', 'nine'], choices: 3 },
        { type: 'pop-balloons', targets: ['nine', 'eight'] },
        { type: 'say-it', words: ['eight', 'nine', 'ten'] },
      ],
    },
    {
      id: 'numbers-boss',
      title: 'Number party!',
      isBoss: true,
      newWords: [],
      activities: [
        { type: 'count', targets: ['five', 'three'] },
        { type: 'memory', pairs: ['one', 'seven', 'ten', 'four'] },
        { type: 'listen-tap', targets: ['six', 'nine', 'two', 'eight'], choices: 4 },
        { type: 'say-it', words: ['five', 'ten'] },
      ],
    },
  ],
}
