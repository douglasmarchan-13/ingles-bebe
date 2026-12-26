import type { Activity, World, WordId } from './types.ts'
import { songById } from './songs.ts'

const ID = /^[a-z0-9-]{1,60}$/
const MAX_NEW_WORDS_PER_LESSON = 4
/** Más de 6 objetos para arrastrar cansa a un niño pequeño. */
export const MAX_COUNT = 6

/** Palabras que usa una actividad. */
export function activityWords(activity: Activity): WordId[] {
  switch (activity.type) {
    case 'intro':
    case 'say-it':
      return activity.words
    case 'memory':
      return activity.pairs
    case 'song':
      return [...new Set(songById(activity.song)?.lines.flatMap((l) => l.words) ?? [])]
    default:
      return activity.targets
  }
}

/**
 * Revisa que el contenido sea coherente. Devuelve la lista de errores
 * (vacía si todo está bien). Lo usan los tests y el generador de seed.sql.
 */
export function validateWorlds(worlds: World[], upcomingIds: string[] = []): string[] {
  const errors: string[] = []
  const worldIds = new Set<string>()
  const lessonIds = new Set<string>()
  const globalWordIds = new Set<string>()

  for (const id of upcomingIds) {
    if (worldIds.has(id)) errors.push(`World id duplicado: ${id}`)
    worldIds.add(id)
  }

  for (const world of worlds) {
    if (!ID.test(world.id)) errors.push(`World id inválido: ${world.id}`)
    if (worldIds.has(world.id)) errors.push(`World id duplicado: ${world.id}`)
    worldIds.add(world.id)

    const wordIds = new Set<string>()
    for (const w of world.words) {
      if (!ID.test(w.id)) errors.push(`[${world.id}] word id inválido: ${w.id}`)
      if (globalWordIds.has(w.id)) errors.push(`[${world.id}] word id repetido en otro mundo: ${w.id}`)
      wordIds.add(w.id)
      globalWordIds.add(w.id)
    }

    const introduced = new Set<string>()
    if (world.lessons.length === 0) errors.push(`[${world.id}] no tiene lecciones`)
    if (!world.lessons.at(-1)?.isBoss)
      errors.push(`[${world.id}] la última lección debe ser el jefe (isBoss)`)

    for (const lesson of world.lessons) {
      const where = `[${world.id}/${lesson.id}]`
      if (!ID.test(lesson.id)) errors.push(`${where} lesson id inválido`)
      if (lessonIds.has(lesson.id)) errors.push(`${where} lesson id duplicado`)
      lessonIds.add(lesson.id)

      if (lesson.newWords.length > MAX_NEW_WORDS_PER_LESSON) {
        errors.push(`${where} tiene más de ${MAX_NEW_WORDS_PER_LESSON} palabras nuevas`)
      }
      if (lesson.activities.length === 0) errors.push(`${where} no tiene actividades`)

      for (const id of lesson.newWords) {
        if (!wordIds.has(id)) errors.push(`${where} newWords usa palabra desconocida: ${id}`)
        introduced.add(id)
      }

      for (const activity of lesson.activities) {
        if (activity.type === 'song') {
          const song = songById(activity.song)
          if (!song) errors.push(`${where} canción desconocida: ${activity.song}`)
          else if (song.worldId !== world.id) errors.push(`${where} la canción ${song.id} es de otro mundo`)
        }
        for (const id of activityWords(activity)) {
          const word = world.words.find((w) => w.id === id)
          if (!word) {
            errors.push(`${where} ${activity.type} usa palabra desconocida: ${id}`)
            continue
          }
          if (!introduced.has(id)) errors.push(`${where} ${activity.type} usa "${id}" antes de enseñarla`)
          if (activity.type === 'count' && !(word.value && word.value <= MAX_COUNT)) {
            errors.push(`${where} count necesita un número de 1 a ${MAX_COUNT}: ${id}`)
          }
          if (activity.type === 'animal-sound' && !word.sound) {
            errors.push(`${where} animal-sound necesita una palabra con sonido: ${id}`)
          }
          if (activity.type === 'paint' && !word.color) {
            errors.push(`${where} paint necesita un color: ${id}`)
          }
          if (activity.type === 'simon-says' && !word.command) {
            errors.push(`${where} simon-says necesita una orden (command): ${id}`)
          }
          if (activity.type === 'build-sentence' && sentenceTiles(word.text).length < 2) {
            errors.push(`${where} build-sentence necesita una oración de 2+ palabras: ${id}`)
          }
        }
      }
    }

    // Las escenas de las oraciones usan palabras de mundos anteriores.
    for (const w of world.words) {
      for (const id of w.scene ?? []) {
        if (!globalWordIds.has(id) || wordIds.has(id)) {
          errors.push(`[${world.id}] la escena de "${w.id}" usa "${id}", que no es de un mundo anterior`)
        }
      }
    }

    for (const id of wordIds) {
      if (!introduced.has(id)) errors.push(`[${world.id}] la palabra "${id}" nunca se enseña`)
    }
  }

  return errors
}

/** Fichas de una oración: sus palabras sin puntuación ("Hello, mom!" → Hello, mom). */
export function sentenceTiles(text: string): string[] {
  return text
    .split(/\s+/)
    .map((t) => t.replace(/[^A-Za-z0-9'-]/g, ''))
    .filter(Boolean)
}
