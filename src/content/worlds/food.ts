import type { World } from '../types.ts'

const word = (id: string, text: string, sayAlso?: string[]) => ({ id, text, sayAlso })

export const foodWorld: World = {
  id: 'food',
  title: 'Food',
  emoji: '🍎',
  minAge: 3,
  color: 'var(--world-food)',
  words: [
    word('apple', 'Apple', ['apples', 'apel', 'happle', 'apple pie']),
    word('banana', 'Banana', ['bananas', 'banan', 'nana']),
    word('milk', 'Milk', ['melk', 'milks', 'mil', 'meal']),
    word('bread', 'Bread', ['bred', 'breath', 'bret', 'red']),
    word('egg', 'Egg', ['eggs', 'ag', 'eg', 'ech', 'and']),
    word('cheese', 'Cheese', ['chees', 'jeez', 'cheez', 'cheesy']),
    word('cake', 'Cake', ['cakes', 'kick', 'kate', 'cape']),
    word('water', 'Water', ['wader', 'what are', 'waters', 'wata', 'quarter']),
  ],
  lessons: [
    {
      id: 'food-1',
      title: 'Apple, banana, milk',
      newWords: ['apple', 'banana', 'milk'],
      activities: [
        { type: 'intro', words: ['apple', 'banana', 'milk'] },
        { type: 'listen-tap', targets: ['banana', 'milk', 'apple'], choices: 2 },
        { type: 'drag-drop', targets: ['apple', 'milk'] },
        { type: 'say-it', words: ['apple', 'banana', 'milk'] },
      ],
    },
    {
      id: 'food-2',
      title: 'Breakfast',
      newWords: ['bread', 'egg', 'cheese'],
      activities: [
        { type: 'intro', words: ['bread', 'egg', 'cheese'] },
        { type: 'listen-tap', targets: ['egg', 'cheese', 'bread'], choices: 3 },
        { type: 'memory', pairs: ['bread', 'egg', 'cheese'] },
        { type: 'say-it', words: ['bread', 'egg', 'cheese'] },
      ],
    },
    {
      id: 'food-3',
      title: 'Cake and water',
      newWords: ['cake', 'water'],
      activities: [
        { type: 'intro', words: ['cake', 'water'] },
        { type: 'drag-drop', targets: ['cake', 'water', 'banana'] },
        { type: 'song', song: 'yummy' },
        { type: 'say-it', words: ['cake', 'water'] },
      ],
    },
    {
      id: 'food-boss',
      title: 'Picnic time!',
      isBoss: true,
      newWords: [],
      activities: [
        { type: 'drag-drop', targets: ['cheese', 'apple', 'cake'] },
        { type: 'memory', pairs: ['banana', 'milk', 'egg', 'water'] },
        { type: 'listen-tap', targets: ['bread', 'cake'], choices: 4 },
        { type: 'say-it', words: ['apple', 'cheese'] },
      ],
    },
  ],
}
