import type { World } from '../types.ts'

const word = (id: string, text: string, sayAlso?: string[]) => ({ id, text, sayAlso })

/**
 * Pronombres. Los dibujos muestran a quién se señala: "I" (yo, me señalo),
 * "you" (tú, la mano te señala), "he"/"she" (un niño o una niña marcados),
 * "we" (yo y mi amigo) y "they" (ellos, allá).
 */
export const pronounsWorld: World = {
  id: 'pronouns',
  title: 'Pronouns',
  emoji: '🙋',
  minAge: 5,
  color: 'var(--world-pronouns)',
  words: [
    word('i', 'I', ['eye', 'ai', 'aye', 'hi', 'me']),
    word('you', 'You', ['u', 'yu', 'hugh', 'yo', 'use']),
    word('he', 'He', ['hee', 'here', 'hey', 'his']),
    word('she', 'She', ['shee', 'see', 'chi', 'sea', 'shes']),
    word('we', 'We', ['wee', 'oui', 'wii', 'with', 'week']),
    word('they', 'They', ['day', 'thay', 'dey', 'the', 'there']),
  ],
  lessons: [
    {
      id: 'pronouns-1',
      title: 'I and you',
      newWords: ['i', 'you'],
      activities: [
        { type: 'intro', words: ['i', 'you'] },
        { type: 'listen-tap', targets: ['you', 'i', 'you'], choices: 2 },
        { type: 'say-it', words: ['i', 'you'] },
      ],
    },
    {
      id: 'pronouns-2',
      title: 'He and she',
      newWords: ['he', 'she'],
      activities: [
        { type: 'intro', words: ['he', 'she'] },
        { type: 'listen-tap', targets: ['she', 'he', 'she'], choices: 2 },
        { type: 'memory', pairs: ['he', 'she', 'i'] },
        { type: 'say-it', words: ['he', 'she'] },
      ],
    },
    {
      id: 'pronouns-3',
      title: 'We and they',
      newWords: ['we', 'they'],
      activities: [
        { type: 'intro', words: ['we', 'they'] },
        { type: 'listen-tap', targets: ['they', 'we', 'you'], choices: 3 },
        { type: 'drag-drop', targets: ['we', 'they'] },
        { type: 'say-it', words: ['we', 'they'] },
      ],
    },
    {
      id: 'pronouns-boss',
      title: 'Who is it?',
      isBoss: true,
      newWords: [],
      activities: [
        { type: 'listen-tap', targets: ['he', 'we', 'i', 'they'], choices: 4 },
        { type: 'memory', pairs: ['you', 'she', 'we', 'they'] },
        { type: 'say-it', words: ['she', 'we'] },
      ],
    },
  ],
}
