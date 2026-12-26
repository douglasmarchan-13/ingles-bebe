import type { World } from '../types.ts'

const word = (id: string, text: string, command: string, sayAlso?: string[]) => ({
  id,
  text,
  command,
  sayAlso,
})

export const actionsWorld: World = {
  id: 'actions',
  title: 'Actions',
  emoji: '🏃',
  minAge: 4,
  color: 'var(--world-actions)',
  words: [
    word('jump', 'Jump', 'Jump, jump, jump!', ['jam', 'jumps', 'champ', 'chump', 'jumping']),
    word('run', 'Run', 'Run in place!', ['ran', 'rum', 'fun', 'running']),
    word('clap', 'Clap', 'Clap your hands!', ['club', 'cap', 'klap', 'clapping']),
    word('sit', 'Sit', 'Sit down!', ['seat', 'set', 'sid', 'sit down']),
    word('sleep', 'Sleep', 'Close your eyes and sleep!', ['slip', 'sleeps', 'asleep', 'sleeping']),
    word('eat', 'Eat', 'Pretend to eat!', ['eats', 'heat', 'eight', 'eating']),
    word('dance', 'Dance', 'Dance, dance, dance!', ['dans', 'dense', 'dancing', 'dunce']),
    word('wave', 'Wave', 'Wave bye-bye!', ['wait', 'weave', 'waves', 'waving']),
  ],
  lessons: [
    {
      id: 'actions-1',
      title: 'Jump, run, clap',
      newWords: ['jump', 'run', 'clap'],
      activities: [
        { type: 'intro', words: ['jump', 'run', 'clap'] },
        { type: 'simon-says', targets: ['jump', 'clap', 'run'] },
        { type: 'listen-tap', targets: ['run', 'jump', 'clap'], choices: 3 },
        { type: 'say-it', words: ['jump', 'run', 'clap'] },
      ],
    },
    {
      id: 'actions-2',
      title: 'Sit and sleep',
      newWords: ['sit', 'sleep'],
      activities: [
        { type: 'intro', words: ['sit', 'sleep'] },
        { type: 'simon-says', targets: ['sit', 'sleep'] },
        { type: 'drag-drop', targets: ['sleep', 'sit', 'jump'] },
        { type: 'say-it', words: ['sit', 'sleep'] },
      ],
    },
    {
      id: 'actions-3',
      title: 'Eat, dance, wave',
      newWords: ['eat', 'dance', 'wave'],
      activities: [
        { type: 'intro', words: ['eat', 'dance', 'wave'] },
        { type: 'simon-says', targets: ['dance', 'wave', 'eat'] },
        { type: 'song', song: 'move-with-me' },
        { type: 'say-it', words: ['eat', 'dance', 'wave'] },
      ],
    },
    {
      id: 'actions-boss',
      title: 'Party moves!',
      isBoss: true,
      newWords: [],
      activities: [
        { type: 'simon-says', targets: ['clap', 'jump', 'dance', 'sit'] },
        { type: 'memory', pairs: ['run', 'sleep', 'eat', 'wave'] },
        { type: 'listen-tap', targets: ['dance', 'clap', 'sleep'], choices: 4 },
        { type: 'say-it', words: ['jump', 'wave'] },
      ],
    },
  ],
}
