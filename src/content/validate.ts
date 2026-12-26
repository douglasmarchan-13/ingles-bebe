import type { World } from './types.ts'

const ID = /^[a-z0-9-]{1,60}$/
const MAX_NEW_WORDS_PER_LESSON = 4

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
        const used =
          activity.type === 'listen-tap' || activity.type === 'pop-balloons'
            ? activity.targets
            : activity.type === 'memory'
              ? activity.pairs
              : activity.words
        for (const id of used) {
          if (!wordIds.has(id)) errors.push(`${where} ${activity.type} usa palabra desconocida: ${id}`)
          else if (!introduced.has(id)) {
            errors.push(`${where} ${activity.type} usa "${id}" antes de enseñarla`)
          }
        }
      }
    }

    for (const id of wordIds) {
      if (!introduced.has(id)) errors.push(`[${world.id}] la palabra "${id}" nunca se enseña`)
    }
  }

  return errors
}
