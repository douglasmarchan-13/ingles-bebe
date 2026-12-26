import type { World } from '../types.ts'

const word = (id: string, text: string) => ({
  id,
  text,
  image: `hello/${id}`,
  audio: `/audio/hello/${id}.mp3`,
})

export const helloWorld: World = {
  id: 'hello',
  title: 'Hello!',
  emoji: '👋',
  minAge: 3,
  color: 'var(--world-hello)',
  words: [
    word('hello', 'Hello'),
    word('bye', 'Bye-bye'),
    word('yes', 'Yes'),
    word('no', 'No'),
    word('please', 'Please'),
    word('thank-you', 'Thank you'),
  ],
  lessons: [
    {
      id: 'hello-1',
      title: 'Hello and bye',
      newWords: ['hello', 'bye'],
      activities: [
        { type: 'intro', words: ['hello', 'bye'] },
        { type: 'listen-tap', targets: ['hello', 'bye'], choices: 2 },
        { type: 'say-it', words: ['hello', 'bye'] },
      ],
    },
    {
      id: 'hello-2',
      title: 'Yes and no',
      newWords: ['yes', 'no'],
      activities: [
        { type: 'intro', words: ['yes', 'no'] },
        { type: 'listen-tap', targets: ['yes', 'no', 'hello'], choices: 2 },
        { type: 'say-it', words: ['yes', 'no'] },
      ],
    },
    {
      id: 'hello-3',
      title: 'Magic words',
      newWords: ['please', 'thank-you'],
      activities: [
        { type: 'intro', words: ['please', 'thank-you'] },
        { type: 'listen-tap', targets: ['please', 'thank-you', 'bye'], choices: 3 },
        { type: 'say-it', words: ['please', 'thank-you'] },
      ],
    },
    {
      id: 'hello-boss',
      title: 'Party time!',
      isBoss: true,
      newWords: [],
      activities: [
        { type: 'memory', pairs: ['hello', 'bye', 'yes', 'please'] },
        { type: 'listen-tap', targets: ['no', 'thank-you', 'hello', 'yes'], choices: 3 },
        { type: 'say-it', words: ['hello', 'thank-you'] },
      ],
    },
  ],
}
