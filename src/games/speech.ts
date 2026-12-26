import { say } from '../audio/voice.ts'
import { audioKey, type Word, type World } from '../content/types.ts'

/**
 * Frases de la voz guía. Cada una puede tener su MP3 en
 * src/assets/audio/phrases/<clave>.mp3; si no, se usa la voz del sistema.
 */
export const PRAISE = ['Great job!', 'Yes!', 'Super!', 'You got it!', 'Wow!', 'Amazing!'] as const

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export function sayPhrase(text: string): Promise<void> {
  return say(text, `phrases/${slug(text)}`)
}

export function sayWord(world: World, word: Word): Promise<void> {
  return say(word.text, audioKey(world.id, word.id))
}

export function praise(rng: () => number = Math.random): Promise<void> {
  return sayPhrase(PRAISE[Math.floor(rng() * PRAISE.length)])
}

/** "Where is… red?": la frase y luego la palabra (cada una puede ser un MP3). */
export async function prompt(world: World, phrase: string, word: Word): Promise<void> {
  await sayPhrase(phrase)
  await sayWord(world, word)
}

/**
 * Cómo se pide "toca el correcto" en cada mundo: "Where is red?" suena bien,
 * pero "Where is jump?" no; para acciones, pronombres y oraciones es "Find…".
 */
export function findPhrase(world: World): string {
  return ['actions', 'pronouns', 'sentences'].includes(world.id) ? 'Find' : 'Where is'
}

export function wordById(world: World, id: string): Word {
  const word = world.words.find((w) => w.id === id)
  if (!word) throw new Error(`Unknown word ${id} in world ${world.id}`)
  return word
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
