import type { World } from '../types.ts'

const word = (id: string, text: string, sound: string, sayAlso?: string[]) => ({ id, text, sound, sayAlso })

export const animalsWorld: World = {
  id: 'animals',
  title: 'Animals',
  emoji: '🐶',
  minAge: 3,
  color: 'var(--world-animals)',
  words: [
    word('dog', 'Dog', 'Woof woof!', ['doggy', 'dock', 'doug', 'duck dog']),
    word('cat', 'Cat', 'Meow!', ['kitty', 'cut', 'kat', 'cap']),
    word('duck', 'Duck', 'Quack quack!', ['dock', 'duckie', 'doc']),
    word('cow', 'Cow', 'Moo!', ['cao', 'ciao', 'how']),
    word('pig', 'Pig', 'Oink oink!', ['piggy', 'big', 'peg']),
    word('frog', 'Frog', 'Ribbit!', ['frock', 'fog', 'frogs']),
    word('lion', 'Lion', 'Roar!', ['line', 'lying', 'leon']),
    word('bear', 'Bear', 'Grrr!', ['bare', 'bar', 'beer']),
    word('rabbit', 'Rabbit', 'Hop hop!', ['rabbi', 'bunny', 'rabit']),
  ],
  lessons: [
    {
      id: 'animals-1',
      title: 'Dog, cat, duck',
      newWords: ['dog', 'cat', 'duck'],
      activities: [
        { type: 'intro', words: ['dog', 'cat', 'duck'] },
        { type: 'animal-sound', targets: ['cat', 'dog'], choices: 2 },
        { type: 'listen-tap', targets: ['duck', 'dog', 'cat'], choices: 3 },
        { type: 'say-it', words: ['dog', 'cat', 'duck'] },
      ],
    },
    {
      id: 'animals-2',
      title: 'On the farm',
      newWords: ['cow', 'pig'],
      activities: [
        { type: 'intro', words: ['cow', 'pig'] },
        { type: 'animal-sound', targets: ['cow', 'pig', 'duck'], choices: 3 },
        { type: 'drag-drop', targets: ['pig', 'cow'] },
        { type: 'say-it', words: ['cow', 'pig'] },
      ],
    },
    {
      id: 'animals-3',
      title: 'Frog and lion',
      newWords: ['frog', 'lion'],
      activities: [
        { type: 'intro', words: ['frog', 'lion'] },
        { type: 'listen-tap', targets: ['lion', 'frog', 'cow'], choices: 3 },
        { type: 'animal-sound', targets: ['frog', 'lion'], choices: 3 },
        { type: 'say-it', words: ['frog', 'lion'] },
      ],
    },
    {
      id: 'animals-4',
      title: 'Bear and rabbit',
      newWords: ['bear', 'rabbit'],
      activities: [
        { type: 'intro', words: ['bear', 'rabbit'] },
        { type: 'memory', pairs: ['bear', 'rabbit', 'pig'] },
        { type: 'drag-drop', targets: ['rabbit', 'bear'] },
        { type: 'say-it', words: ['bear', 'rabbit'] },
      ],
    },
    {
      id: 'animals-boss',
      title: 'Zoo party!',
      isBoss: true,
      newWords: [],
      activities: [
        { type: 'animal-sound', targets: ['dog', 'cow', 'lion', 'duck'], choices: 4 },
        { type: 'memory', pairs: ['cat', 'frog', 'bear', 'pig'] },
        { type: 'drag-drop', targets: ['rabbit', 'duck'] },
        { type: 'say-it', words: ['dog', 'lion'] },
      ],
    },
  ],
}
