import type { World } from '../types.ts'

const word = (id: string, text: string) => ({
  id,
  text,
  image: `colors/${id}`,
  audio: `/audio/colors/${id}.mp3`,
})

export const colorsWorld: World = {
  id: 'colors',
  title: 'Colors',
  emoji: '🎨',
  minAge: 3,
  color: 'var(--world-colors)',
  words: [
    word('red', 'Red'),
    word('blue', 'Blue'),
    word('yellow', 'Yellow'),
    word('green', 'Green'),
    word('orange', 'Orange'),
    word('purple', 'Purple'),
    word('pink', 'Pink'),
    word('black', 'Black'),
    word('white', 'White'),
  ],
  lessons: [
    {
      id: 'colors-1',
      title: 'Red, blue, yellow',
      newWords: ['red', 'blue', 'yellow'],
      activities: [
        { type: 'intro', words: ['red', 'blue', 'yellow'] },
        { type: 'listen-tap', targets: ['red', 'blue', 'yellow'], choices: 2 },
        { type: 'pop-balloons', targets: ['red', 'blue'] },
        { type: 'say-it', words: ['red', 'blue', 'yellow'] },
      ],
    },
    {
      id: 'colors-2',
      title: 'Green and orange',
      newWords: ['green', 'orange'],
      activities: [
        { type: 'intro', words: ['green', 'orange'] },
        { type: 'listen-tap', targets: ['green', 'orange', 'red'], choices: 3 },
        { type: 'memory', pairs: ['green', 'orange', 'blue'] },
        { type: 'say-it', words: ['green', 'orange'] },
      ],
    },
    {
      id: 'colors-3',
      title: 'Purple and pink',
      newWords: ['purple', 'pink'],
      activities: [
        { type: 'intro', words: ['purple', 'pink'] },
        { type: 'pop-balloons', targets: ['purple', 'pink', 'yellow'] },
        { type: 'listen-tap', targets: ['pink', 'purple', 'green'], choices: 3 },
        { type: 'say-it', words: ['purple', 'pink'] },
      ],
    },
    {
      id: 'colors-4',
      title: 'Black and white',
      newWords: ['black', 'white'],
      activities: [
        { type: 'intro', words: ['black', 'white'] },
        { type: 'listen-tap', targets: ['black', 'white', 'orange'], choices: 3 },
        { type: 'memory', pairs: ['black', 'white', 'pink', 'red'] },
        { type: 'say-it', words: ['black', 'white'] },
      ],
    },
    {
      id: 'colors-boss',
      title: 'Rainbow party!',
      isBoss: true,
      newWords: [],
      activities: [
        { type: 'pop-balloons', targets: ['red', 'green', 'purple', 'white'] },
        { type: 'memory', pairs: ['blue', 'yellow', 'orange', 'pink'] },
        { type: 'listen-tap', targets: ['black', 'green', 'red', 'purple'], choices: 4 },
        { type: 'say-it', words: ['red', 'blue', 'green'] },
      ],
    },
  ],
}
