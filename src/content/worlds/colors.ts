import type { World } from '../types.ts'

const word = (id: string, text: string, color: string, sayAlso?: string[]) => ({ id, text, color, sayAlso })

export const colorsWorld: World = {
  id: 'colors',
  title: 'Colors',
  emoji: '🎨',
  minAge: 3,
  color: 'var(--world-colors)',
  words: [
    word('red', 'Red', '#ef3e4a', ['read', 'rad', 'wed']),
    word('blue', 'Blue', '#2f7de1', ['blew', 'boo']),
    word('yellow', 'Yellow', '#ffd23f', ['yello', 'jello', 'hello']),
    word('green', 'Green', '#3fbf4f', ['greene', 'grin']),
    word('orange', 'Orange', '#ff8c1a', ['orang', 'orange juice']),
    word('purple', 'Purple', '#8e4bd6', ['purpel', 'puppy']),
    word('pink', 'Pink', '#ff7eb6', ['pinky', 'peek']),
    word('black', 'Black', '#2b2d42', ['back', 'block']),
    word('white', 'White', '#ffffff', ['wide', 'why', 'wife']),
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
      id: 'colors-paint',
      title: "Let's paint!",
      newWords: [],
      activities: [
        { type: 'paint', targets: ['red', 'yellow', 'blue', 'green'] },
        { type: 'listen-tap', targets: ['pink', 'orange'], choices: 4 },
        { type: 'paint', targets: ['purple', 'orange'] },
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
        { type: 'paint', targets: ['pink'] },
        { type: 'say-it', words: ['red', 'blue', 'green'] },
      ],
    },
  ],
}
