import { Mascot, type MascotMood } from '../../components/Mascot.tsx'
import { BigButton, type ButtonColor } from '../../components/BigButton.tsx'
import { worlds, upcomingWorlds } from '../../content/index.ts'
import { Avatar } from '../../components/Avatar.tsx'
import { AVATARS } from '../../profiles/catalog.ts'
import { WordArt } from '../../art/WordArt.tsx'
import { ACCESSORIES, allStickers, stickerFor } from '../../rewards/rewards.ts'
import { StickerArt } from '../../rewards/StickerArt.tsx'
import { Celebration } from '../play/Celebration.tsx'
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
        <h2>Pip outfits</h2>
        <div className={styles.row}>
          {ACCESSORIES.map((a) => (
            <figure key={a.id} className={styles.figure}>
              <Mascot mood="happy" size={110} idle={false} accessory={a.id} />
              <figcaption>{`${a.name} · ⭐${a.stars}`}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section>
        <h2>Word art</h2>
        {worlds.map((w) => (
          <div key={w.id} className={styles.row}>
            {w.words.map((word) => (
              <figure key={word.id} className={styles.figure}>
                <WordArt worldId={w.id} word={word} size={80} />
                <figcaption>{word.text}</figcaption>
              </figure>
            ))}
          </div>
        ))}
      </section>

      <section>
        <h2>Stickers</h2>
        <div className={styles.row}>
          {allStickers(worlds).map((s, i) => (
            <StickerArt key={s.lessonId} sticker={s} size={72} locked={i % 7 === 6} />
          ))}
        </div>
      </section>

      <section>
        <h2>Celebration</h2>
        <div className={styles.celebration}>
          <Celebration
            world={worlds[2]}
            lesson={worlds[2].lessons[0]}
            stars={5}
            passed
            onRetry={() => {}}
            sticker={stickerFor(worlds[2], worlds[2].lessons[0])}
            accessories={['sunglasses']}
            accessory={null}
          />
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
