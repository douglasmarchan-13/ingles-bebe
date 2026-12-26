import type { Word } from '../content/types.ts'

/**
 * ¿El niño dijo la palabra? Somos generosos a propósito: un niño de 4 años no
 * pronuncia perfecto y el reconocedor está entrenado con voces adultas.
 */

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Distancia de edición (Levenshtein), para tolerar una letra de diferencia. */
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

function targets(word: Word): string[] {
  const all = [word.text, word.id.replace(/-/g, ' '), ...(word.sayAlso ?? [])]
  return [...new Set(all.map(normalize).filter(Boolean))]
}

function phraseMatches(heard: string, target: string): boolean {
  const compactHeard = heard.replace(/ /g, '')
  const compactTarget = target.replace(/ /g, '')
  if (compactHeard === compactTarget) return true
  // La palabra aparece dentro de lo que dijo ("red!" → "it's red").
  if (` ${heard} `.includes(` ${target} `)) return true
  // Una letra de diferencia en palabras de 4+ letras ("yelow").
  if (compactTarget.length >= 4) {
    const tolerance = compactTarget.length >= 7 ? 2 : 1
    if (editDistance(compactHeard, compactTarget) <= tolerance) return true
    return heard.split(' ').some((w) => w.length >= 3 && editDistance(w, compactTarget) <= tolerance)
  }
  return false
}

/** Fracción de palabras de una oración que debe reconocerse. */
export const SENTENCE_MATCH = 0.75

/**
 * Oraciones: basta con reconocer la mayoría de sus palabras, en cualquier
 * orden ("I see dog" vale por "I see a dog").
 */
function sentenceMatches(heard: string, target: string): boolean {
  const wanted = target.split(' ')
  if (wanted.length < 3) return false
  const said = heard.split(' ')
  const found = wanted.filter((w) =>
    said.some((h) => h === w || (w.length >= 4 && editDistance(h, w) <= 1)),
  ).length
  return found >= Math.ceil(wanted.length * SENTENCE_MATCH)
}

export function saidWord(transcripts: string[], word: Word): boolean {
  const wanted = targets(word)
  return transcripts.some((t) => {
    const heard = normalize(t)
    return (
      heard.length > 0 &&
      wanted.some((target) => phraseMatches(heard, target) || sentenceMatches(heard, target))
    )
  })
}
