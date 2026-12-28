import { worlds } from '../content/index.ts'
import type { Word } from '../content/types.ts'

/**
 * ¿El niño dijo la palabra? Somos generosos a propósito: un niño de 4 años no
 * pronuncia perfecto y el reconocedor está entrenado con voces adultas.
 *
 * La exigencia va de 3 (muy flexible, primeros mundos) a 5 (la más estricta,
 * mundos finales); ver `strictnessForWorld`. En todos los niveles se rechaza lo
 * que no se parece en nada, y lo que se parece más a otra palabra del mundo.
 */

export type Strictness = 3 | 4 | 5

interface Rules {
  /** Fracción de letras que pueden cambiar (se redondea); 0 = reglas fijas del nivel 5. */
  ratio: number
  /** Fracción de palabras de una oración que debe reconocerse. */
  sentence: number
}

const RULES: Record<Strictness, Rules> = {
  3: { ratio: 0.34, sentence: 0.6 },
  4: { ratio: 0.25, sentence: 0.67 },
  5: { ratio: 0, sentence: 0.75 },
}

/** Fracción de palabras de una oración que debe reconocerse en el nivel más estricto. */
export const SENTENCE_MATCH = RULES[5].sentence

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Distancia de edición (Levenshtein), para tolerar letras de diferencia. */
export function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]
    dp[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j]
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return dp[b.length]
}

/** Sonidos iniciales que un niño pequeño suele cambiar entre sí (wabbit = rabbit). */
const SOUND_GROUP: Record<string, string> = {
  b: 'p',
  p: 'p',
  d: 't',
  t: 't',
  g: 'k',
  k: 'k',
  c: 'k',
  q: 'k',
  v: 'f',
  f: 'f',
  s: 's',
  z: 's',
  r: 'r',
  l: 'r',
  w: 'r',
}

/** Primer sonido: los niños cambian el final de la palabra, casi nunca el arranque. */
function firstSound(word: string): string {
  const w = word.replace(/^th/, 't').replace(/^ph/, 'f')
  const c = w[0] ?? ''
  if ('aeiou'.includes(c)) return 'vowel'
  return SOUND_GROUP[c] ?? c
}

/** Letras que pueden cambiar en una palabra de `length` letras. */
function tolerance(length: number, strictness: Strictness): number {
  const { ratio } = RULES[strictness]
  if (ratio === 0) return length >= 7 ? 2 : length >= 4 ? 1 : 0
  if (length < 3) return 0
  return Math.max(1, Math.round(length * ratio))
}

function wordMatches(heard: string, target: string, strictness: Strictness): boolean {
  if (heard === target) return true
  const tol = tolerance(target.length, strictness)
  // Niveles flexibles: empieza con la palabra ("tenth", "10th", "reddish").
  if (strictness < 5 && target.length >= 3 && heard.startsWith(target)) return true
  if (tol === 0) return false
  // Niveles flexibles: el primer sonido debe coincidir ("five" ≠ "nine", "frog" ≠ "dog").
  if (strictness < 5 && firstSound(heard) !== firstSound(target)) return false
  return editDistance(heard, target) <= tol
}

function phraseMatches(heard: string, target: string, strictness: Strictness): boolean {
  const compactHeard = heard.replace(/ /g, '')
  const compactTarget = target.replace(/ /g, '')
  if (compactHeard === compactTarget) return true
  // La palabra aparece dentro de lo que dijo ("red!" → "it's red").
  if (` ${heard} `.includes(` ${target} `)) return true
  if (wordMatches(compactHeard, compactTarget, strictness)) return true
  // Alguna palabra de lo que dijo se parece ("it's yelow").
  return heard.split(' ').some((w) => w.length >= 3 && wordMatches(w, compactTarget, strictness))
}

/**
 * Oraciones: basta con reconocer la mayoría de sus palabras, en cualquier
 * orden ("I see dog" vale por "I see a dog").
 */
function sentenceMatches(heard: string, target: string, strictness: Strictness): boolean {
  const wanted = target.split(' ')
  if (wanted.length < 3) return false
  const said = heard.split(' ')
  const found = wanted.filter((w) =>
    said.some(
      (h) =>
        h === w ||
        (w.length >= 4 && editDistance(h, w) <= 1) ||
        (w.length >= 3 && wordMatches(h, w, strictness)),
    ),
  ).length
  return found >= Math.ceil(wanted.length * RULES[strictness].sentence)
}

function targets(word: Word): string[] {
  const all = [word.text, word.id.replace(/-/g, ' '), ...(word.sayAlso ?? [])]
  return [...new Set(all.map(normalize).filter(Boolean))]
}

/** Qué tan lejos está lo que dijo de una palabra (0 = la dijo tal cual). */
function closeness(heard: string, word: Word): number {
  const compactHeard = heard.replace(/ /g, '')
  const parts = heard.split(' ')
  let best = Infinity
  for (const target of targets(word)) {
    if (` ${heard} `.includes(` ${target} `)) return 0
    const t = target.replace(/ /g, '')
    best = Math.min(best, editDistance(compactHeard, t), ...parts.map((p) => editDistance(p, t)))
  }
  return best
}

/**
 * ¿Dijo `word`? `others` son las demás palabras del mundo: si lo que dijo se
 * parece más a una de ellas ("grandpa" cuando se pide "grandma"), no cuenta.
 */
export function saidWord(
  transcripts: string[],
  word: Word,
  strictness: Strictness = 5,
  others: readonly Word[] = [],
): boolean {
  const wanted = targets(word)
  const rivals = others.filter((o) => o.id !== word.id)
  return transcripts.some((t) => {
    const heard = normalize(t)
    if (heard.length === 0) return false
    const matches = wanted.some(
      (target) => phraseMatches(heard, target, strictness) || sentenceMatches(heard, target, strictness),
    )
    if (!matches) return false
    const mine = closeness(heard, word)
    return !rivals.some((o) => closeness(heard, o) < mine)
  })
}

/**
 * Exigencia según el lugar del mundo en el mapa: la primera parte (Hello …
 * Family) es muy flexible (3), los siguientes un poco más (4) y los últimos
 * (Pronouns, Sentences) usan la exigencia completa (5).
 */
export function strictnessForWorld(
  worldId: string,
  worldIds: readonly string[] = worlds.map((w) => w.id),
): Strictness {
  const i = worldIds.indexOf(worldId)
  if (i < 0) return 3
  const progress = worldIds.length > 1 ? i / (worldIds.length - 1) : 0
  return progress < 0.6 ? 3 : progress < 0.85 ? 4 : 5
}
