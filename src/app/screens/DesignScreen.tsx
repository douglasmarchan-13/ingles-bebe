import { Mascot, type MascotMood } from '../../components/Mascot.tsx'
import { BigButton, type ButtonColor } from '../../components/BigButton.tsx'
import { worlds, upcomingWorlds } from '../../content/index.ts'
import { Avatar } from '../../components/Avatar.tsx'
import { AVATARS } from '../../profiles/catalog.ts'
import styles from './DesignScreen.module.css'

const moods: MascotMood[] = ['happy', 'cheer', 'thinking', 'sleepy']
const colors: ButtonColor[] = ['sun', 'grass', 'sky', 'berry', 'grape']

/** Catálogo visual del sistema de diseño (solo para desarrollo: /design). */
export function DesignScreen() {
  return (
    <main className={styles.screen}>
      <h1>Design system</h1>

      <section>
        <h2>Pip</h2>
        <div className={styles.row}>
          {moods.map((m) => (
            <figure key={m} className={styles.figure}>
              <Mascot mood={m} size={140} />
              <figcaption>{m}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section>
        <h2>Avatars</h2>
        <div className={styles.row}>
          {AVATARS.map((a) => (
            <figure key={a} className={styles.figure}>
              <Avatar avatar={a} size={96} />
              <figcaption>{a}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section>
        <h2>Buttons</h2>
        <div className={styles.row}>
          {colors.map((c) => (
            <BigButton key={c} color={c}>
              {c}
            </BigButton>
          ))}
          <BigButton disabled>disabled</BigButton>
        </div>
      </section>

      <section>
        <h2>Worlds</h2>
        <ol className={styles.worlds}>
          {worlds.map((w) => (
            <li key={w.id} className={styles.world} style={{ background: w.color }}>
              <span>{w.emoji}</span> {w.title} · {w.lessons.length} lessons · {w.words.length} words
            </li>
          ))}
          {upcomingWorlds.map((w) => (
            <li key={w.id} className={`${styles.world} ${styles.locked}`}>
              <span>{w.emoji}</span> {w.title} · coming soon
            </li>
          ))}
        </ol>
      </section>
    </main>
  )
}
