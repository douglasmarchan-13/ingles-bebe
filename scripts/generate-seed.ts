/**
 * Genera supabase/seed.sql a partir de src/content (la única fuente de verdad).
 * Uso: npm run db:seed           (regenera el archivo)
 *      npm run content:check     (solo valida; falla si seed.sql está desactualizado)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { worlds, upcomingWorlds } from '../src/content/index.ts'
import { validateWorlds } from '../src/content/validate.ts'

const errors = validateWorlds(
  worlds,
  upcomingWorlds.map((w) => w.id),
)
if (errors.length > 0) {
  console.error('El contenido tiene errores:\n' + errors.map((e) => ' - ' + e).join('\n'))
  process.exit(1)
}

const q = (s: string) => `'${s.replaceAll("'", "''")}'`
const lines: string[] = [
  '-- ARCHIVO GENERADO por scripts/generate-seed.ts. No editar a mano.',
  '-- Catálogo de contenido global (mundos, lecciones, palabras).',
  '',
  '-- El orden es único: se aparta el orden actual para poder insertar lecciones o',
  '-- mundos en medio sin chocar con los existentes. El upsert pone el orden nuevo.',
  'update public.worlds set sort_order = sort_order + 100000;',
  'update public.lessons set sort_order = sort_order + 100000;',
  '',
]

const allWorlds = [...worlds.map((w) => ({ id: w.id, title: w.title, minAge: w.minAge })), ...upcomingWorlds]

lines.push('insert into public.worlds (id, sort_order, title, min_age) values')
lines.push(
  allWorlds.map((w, i) => `  (${q(w.id)}, ${i + 1}, ${q(w.title)}, ${w.minAge})`).join(',\n') +
    '\non conflict (id) do update set sort_order = excluded.sort_order, title = excluded.title, min_age = excluded.min_age;',
  '',
)

const lessonRows = worlds.flatMap((w) =>
  w.lessons.map(
    (l, i) => `  (${q(l.id)}, ${q(w.id)}, ${i + 1}, ${q(l.title)}, ${l.isBoss ? 'true' : 'false'})`,
  ),
)
lines.push('insert into public.lessons (id, world_id, sort_order, title, is_boss) values')
lines.push(
  lessonRows.join(',\n') +
    '\non conflict (id) do update set world_id = excluded.world_id, sort_order = excluded.sort_order, title = excluded.title, is_boss = excluded.is_boss;',
  '',
)

const wordRows = worlds.flatMap((w) => w.words.map((x) => `  (${q(x.id)}, ${q(w.id)}, ${q(x.text)})`))
lines.push('insert into public.words (id, world_id, text) values')
lines.push(
  wordRows.join(',\n') +
    '\non conflict (id) do update set world_id = excluded.world_id, text = excluded.text;',
  '',
)

const out = fileURLToPath(new URL('../supabase/seed.sql', import.meta.url))
const sql = lines.join('\n')
const summary = `${allWorlds.length} mundos, ${lessonRows.length} lecciones, ${wordRows.length} palabras`

if (process.argv.includes('--check')) {
  const current = existsSync(out) ? readFileSync(out, 'utf8').replaceAll('\r\n', '\n') : ''
  if (current !== sql) {
    console.error('supabase/seed.sql está desactualizado. Ejecuta: npm run db:seed')
    process.exit(1)
  }
  console.log(`Contenido OK: ${summary}`)
} else {
  writeFileSync(out, sql)
  console.log(`seed.sql generado: ${summary}`)
}
