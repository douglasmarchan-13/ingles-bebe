import type { World } from '../types.ts'

const word = (id: string, text: string, command: string, sayAlso?: string[]) => ({
  id,
  text,
  command,
  sayAlso,
})

export const bodyWorld: World = {
  id: 'body',
  title: 'My Body',
  emoji: '🦶',
  minAge: 3,
  color: 'var(--world-body)',
  words: [
    word('head', 'Head', 'Touch your head!', ['had', 'hit', 'hat', 'ed']),
    word('eyes', 'Eyes', 'Touch your eyes!', ['eye', 'ice', 'ayes', 'i s']),
    word('nose', 'Nose', 'Touch your nose!', ['knows', 'noise', 'nos', 'no s']),
    word('mouth', 'Mouth', 'Touch your mouth!', ['mouse', 'mouf', 'mount', 'mouths']),
    word('ears', 'Ears', 'Touch your ears!', ['ear', 'years', 'here', 'yours']),
    word('hands', 'Hands', 'Show me your hands!', ['hand', 'hens', 'and', 'hans']),
    word('feet', 'Feet', 'Touch your feet!', ['foot', 'fit', 'feed', 'fee']),
    word('tummy', 'Tummy', 'Touch your tummy!', ['tommy', 'belly', 'tamy', 'tummies']),
  ],
  lessons: [
    {
      id: 'body-1',
      title: 'Head, eyes, nose',
      newWords: ['head', 'eyes', 'nose'],
      activities: [
        { type: 'intro', words: ['head', 'eyes', 'nose'] },
        { type: 'simon-says', targets: ['nose', 'head', 'eyes'] },
        { type: 'listen-tap', targets: ['eyes', 'nose'], choices: 3 },
        { type: 'say-it', words: ['head', 'eyes', 'nose'] },
      ],
    },
    {
      id: 'body-2',
      title: 'Mouth and ears',
      newWords: ['mouth', 'ears'],
      activities: [
        { type: 'intro', words: ['mouth', 'ears'] },
        { type: 'simon-says', targets: ['ears', 'mouth', 'nose'] },
        { type: 'listen-tap', targets: ['mouth', 'ears', 'head'], choices: 3 },
        { type: 'say-it', words: ['mouth', 'ears'] },
      ],
    },
    {
      id: 'body-3',
      title: 'Hands, feet, tummy',
      newWords: ['hands', 'feet', 'tummy'],
      activities: [
        { type: 'intro', words: ['hands', 'feet', 'tummy'] },
        { type: 'simon-says', targets: ['tummy', 'feet', 'hands'] },
        { type: 'song', song: 'my-body' },
        { type: 'say-it', words: ['hands', 'feet', 'tummy'] },
      ],
    },
    {
      id: 'body-boss',
      title: 'Simon says!',
      isBoss: true,
      newWords: [],
      activities: [
        { type: 'simon-says', targets: ['eyes', 'feet', 'ears', 'tummy'] },
        { type: 'memory', pairs: ['head', 'mouth', 'hands', 'nose'] },
        { type: 'listen-tap', targets: ['feet', 'ears'], choices: 4 },
        { type: 'say-it', words: ['nose', 'hands'] },
      ],
    },
  ],
}
