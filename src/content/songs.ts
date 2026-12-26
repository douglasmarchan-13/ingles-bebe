import type { Song } from './types.ts'

/**
 * Canciones originales y cortas. Mientras no haya grabación, la app toca una
 * melodía de caja de música y la voz dice cada línea; con un MP3 en
 * src/assets/audio/songs/<id>.mp3 se usa la grabación.
 */
export const songs: Song[] = [
  {
    id: 'my-family',
    title: 'My family',
    worldId: 'family',
    lines: [
      { text: 'Mom and dad, I love you!', words: ['mom', 'dad'] },
      { text: 'Brother, sister, baby too!', words: ['brother', 'sister', 'baby'] },
      { text: 'Grandma, grandpa, hugs for you!', words: ['grandma', 'grandpa'] },
      { text: 'My family, I love you!', words: ['mom', 'dad', 'baby'] },
    ],
  },
  {
    id: 'yummy',
    title: 'Yummy, yummy',
    worldId: 'food',
    lines: [
      { text: 'Apple, banana, yum, yum, yum!', words: ['apple', 'banana'] },
      { text: 'Milk and bread, here they come!', words: ['milk', 'bread'] },
      { text: 'Egg and cheese, yes, please!', words: ['egg', 'cheese'] },
      { text: 'Cake and water, yum, yum, yum!', words: ['cake', 'water'] },
    ],
  },
  {
    id: 'my-body',
    title: 'This is me',
    worldId: 'body',
    lines: [
      { text: 'Head and eyes and nose!', words: ['head', 'eyes', 'nose'] },
      { text: 'Mouth and ears, here it goes!', words: ['mouth', 'ears'] },
      { text: 'Hands up high, feet down low!', words: ['hands', 'feet'] },
      { text: 'Pat your tummy, ho, ho, ho!', words: ['tummy'] },
    ],
  },
  {
    id: 'move-with-me',
    title: 'Move with me',
    worldId: 'actions',
    lines: [
      { text: 'Jump, jump, jump with me!', words: ['jump'] },
      { text: 'Run and clap, one, two, three!', words: ['run', 'clap'] },
      { text: 'Sit down, sleep, then wake up!', words: ['sit', 'sleep'] },
      { text: 'Eat, dance, wave, bye-bye!', words: ['eat', 'dance', 'wave'] },
    ],
  },
]

export function songById(id: string): Song | undefined {
  return songs.find((s) => s.id === id)
}
