import { useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { worlds } from '../../content/index.ts'
import { stickerFor } from '../../rewards/rewards.ts'
import { StickerArt } from '../../rewards/StickerArt.tsx'
import { sfx } from '../../audio/sfx.ts'
import { say } from '../../audio/voice.ts'
import { sayWord } from '../../games/speech.ts'
import { useActiveChild } from '../../state/session.ts'
import { useChildProgress } from './useChildProgress.ts'
import styles from './Rewards.module.css'

/** Álbum de stickers: uno por lección terminada; tocarlo dice la palabra. */
export function StickerBook() {
  const navigate = useNavigate()
  const child = useActiveChild()
  const { loaded, statuses } = useChildProgress(child?.id)
  if (!child || !loaded) return null

  const earned = [...statuses.values()].filter((s) => s.state === 'done').length
  const total = worlds.reduce((n, w) => n + w.lessons.length, 0)

  return (
    <main className={styles.screen}>
      <header className={styles.header}>
        <button
          type="button"
          className={styles.back}
          onClick={() => navigate('/play')}
          aria-label="Back to the map"
        >
          ←
        </button>
        <h1 className={styles.title}>
          Stickers <span className={styles.count}>{`${earned} / ${total}`}</span>
        </h1>
      </header>

      {worlds.map((world) => (
        <section key={world.id} className={styles.page}>
          <h2 className={styles.pageTitle} style={{ background: world.color }}>
            <span aria-hidden>{world.emoji}</span> {world.title}
          </h2>
          <div className={styles.grid}>
            {world.lessons.map((lesson) => {
              const sticker = stickerFor(world, lesson)
              const got = statuses.get(lesson.id)?.state === 'done'
              const word = world.words.find((w) => w.id === sticker.wordId)
              return (
                <motion.button
                  key={lesson.id}
                  type="button"
                  className={styles.slot}
                  whileTap={{ scale: 0.9 }}
                  aria-label={got ? (word?.text ?? `${world.title} trophy`) : 'Not yet'}
                  onClick={() => {
                    if (!got) {
                      sfx.almost()
                      void say('Not yet!')
                    } else if (word) {
                      sfx.tap()
                      void sayWord(world, word)
                    } else {
                      sfx.star()
                      void say(`${world.title} champion!`)
                    }
                  }}
                >
                  <StickerArt sticker={sticker} size={88} locked={!got} />
                </motion.button>
              )
            })}
          </div>
        </section>
      ))}
    </main>
  )
}
