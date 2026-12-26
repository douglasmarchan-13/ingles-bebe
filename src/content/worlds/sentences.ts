import type { World } from '../types.ts'

/**
 * Oraciones cortas hechas con palabras que el niño ya aprendió en otros
 * mundos. Cada una se dibuja con esas palabras (scene).
 */
const sentence = (id: string, text: string, scene: string[], sayAlso?: string[]) => ({
  id,
  text,
  scene,
  sayAlso,
})

export const sentencesWorld: World = {
  id: 'sentences',
  title: 'Sentences',
  emoji: '🧩',
  minAge: 6,
  color: 'var(--world-sentences)',
  words: [
    sentence('hello-mom', 'Hello, mom!', ['hello', 'mom'], ['hello mommy', 'hi mom']),
    sentence('i-see-a-dog', 'I see a dog.', ['eyes', 'dog'], ['i see dog', 'i see the dog']),
    sentence('i-like-apples', 'I like apples.', ['heart', 'apple'], ['i like apple', 'i like the apples']),
    sentence('i-can-jump', 'I can jump!', ['i', 'jump'], ['i can jam', 'i can jumps']),
    sentence('she-eats-cake', 'She eats cake.', ['she', 'cake'], ['she eat cake', 'she is eating cake']),
    sentence('we-love-dad', 'We love dad.', ['we', 'dad'], ['we love daddy', 'we love that']),
    sentence(
      'i-have-two-hands',
      'I have two hands.',
      ['two', 'hands'],
      ['i have two hand', 'i got two hands'],
    ),
  ],
  lessons: [
    {
      id: 'sentences-1',
      title: 'Hello, mom!',
      newWords: ['hello-mom', 'i-see-a-dog'],
      activities: [
        { type: 'intro', words: ['hello-mom', 'i-see-a-dog'] },
        { type: 'build-sentence', targets: ['hello-mom', 'i-see-a-dog'] },
        { type: 'listen-tap', targets: ['i-see-a-dog', 'hello-mom'], choices: 2 },
        { type: 'say-it', words: ['hello-mom', 'i-see-a-dog'] },
      ],
    },
    {
      id: 'sentences-2',
      title: 'I like apples',
      newWords: ['i-like-apples', 'i-can-jump'],
      activities: [
        { type: 'intro', words: ['i-like-apples', 'i-can-jump'] },
        { type: 'build-sentence', targets: ['i-like-apples', 'i-can-jump'] },
        { type: 'listen-tap', targets: ['i-can-jump', 'i-like-apples', 'hello-mom'], choices: 3 },
        { type: 'say-it', words: ['i-like-apples', 'i-can-jump'] },
      ],
    },
    {
      id: 'sentences-3',
      title: 'We love dad',
      newWords: ['she-eats-cake', 'we-love-dad', 'i-have-two-hands'],
      activities: [
        { type: 'intro', words: ['she-eats-cake', 'we-love-dad', 'i-have-two-hands'] },
        { type: 'build-sentence', targets: ['we-love-dad', 'she-eats-cake', 'i-have-two-hands'] },
        { type: 'listen-tap', targets: ['she-eats-cake', 'i-have-two-hands'], choices: 3 },
        { type: 'say-it', words: ['we-love-dad', 'she-eats-cake'] },
      ],
    },
    {
      id: 'sentences-boss',
      title: 'Story time!',
      isBoss: true,
      newWords: [],
      activities: [
        { type: 'build-sentence', targets: ['i-see-a-dog', 'i-like-apples', 'we-love-dad'] },
        { type: 'listen-tap', targets: ['i-can-jump', 'she-eats-cake', 'hello-mom'], choices: 4 },
        { type: 'say-it', words: ['i-have-two-hands', 'i-like-apples'] },
      ],
    },
  ],
}
