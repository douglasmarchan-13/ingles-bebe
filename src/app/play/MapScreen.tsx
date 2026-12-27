import { useEffect, useRef, type CSSProperties } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { Avatar } from '../../components/Avatar.tsx'
import { Mascot } from '../../components/Mascot.tsx'
import { sfx } from '../../audio/sfx.ts'
import { say } from '../../audio/voice.ts'
import { upcomingWorlds, worlds } from '../../content/index.ts'
import { isWorldUnlocked } from '../../engine/unlocks.ts'
import { useActiveChild, useSession } from '../../state/session.ts'
import { useOutfit } from '../../rewards/rewards.ts'
import { useChildProgress } from './useChildProgress.ts'
import styles from './MapScreen.module.css'

/** Posición horizontal en zigzag de cada parada del camino (en % del ancho). */
const ZIGZAG = [50, 72, 78, 60, 36, 22, 28, 46]

/** Índice global de cada lección en el camino, para que el zigzag siga entre mundos. */
const pathIndex = new Map(worlds.flatMap((w) => w.lessons).map((l, i) => [l.id, i]))

/** Mapa de aventura: un camino de lecciones por mundo, de arriba hacia abajo. */
export function MapScreen() {
  const navigate = useNavigate()
  const child = useActiveChild()
  const clearActiveChild = useSession((s) => s.clearActiveChild)
  const { loaded, statuses, nextLesson, stars, reviewReady } = useChildProgress(child?.id)
  const accessory = useOutfit(child?.id, stars)
  // Llevar la vista a la lección que toca, una vez por cada lección nueva.
  // (Se busca por atributo: motion.button no actualiza refs que cambian.)
  const mainRef = useRef<HTMLElement>(null)
  const scrolledTo = useRef<string | null>(null)
  useEffect(() => {
    if (!loaded || !nextLesson || scrolledTo.current === nextLesson) return
    scrolledTo.current = nextLesson
    const frame = requestAnimationFrame(() =>
      mainRef.current?.querySelector('[data-current="true"]')?.scrollIntoView({ block: 'center' }),
    )
    return () => cancelAnimationFrame(frame)
  }, [loaded, nextLesson])

  if (!child) return null

  const open = (lessonId: string) => {
    const status = statuses.get(lessonId)
    if (status?.state === 'locked') {
      sfx.almost()
      void say('Not yet!')
      return
    }
    sfx.tap()
    navigate(`/play/lesson/${lessonId}`)
  }

  const go = (path: string) => {
    sfx.tap()
    navigate(path)
  }

  const switchPlayer = () => {
    clearActiveChild()
    navigate('/who')
  }

  return (
    <main className={styles.screen} ref={mainRef}>
      <header className={styles.topbar}>
        <button type="button" className={styles.player} onClick={switchPlayer} aria-label="Switch player">
          <Avatar avatar={child.avatar} size={52} />
          <span>{child.nickname}</span>
        </button>
        <div className={styles.tools}>
          <button
            type="button"
            className={styles.tool}
            onClick={() => go('/play/stickers')}
            aria-label="Stickers"
          >
            📒
          </button>
          <button
            type="button"
            className={styles.tool}
            onClick={() => go('/play/pip')}
            aria-label="Dress up Pip"
          >
            <Mascot mood="happy" size={44} idle={false} accessory={accessory} />
          </button>
          <span className={styles.stars} aria-label={`${stars} stars`}>
            ⭐ {stars}
          </span>
        </div>
      </header>

      {reviewReady && (
        <div className={styles.reviewDock}>
          <motion.button
            type="button"
            className={styles.review}
            onClick={() => go('/play/review')}
            initial={{ scale: 0 }}
            animate={{ scale: 1, rotate: [0, -3, 3, 0] }}
            transition={{ rotate: { repeat: Infinity, duration: 2.4 } }}
            aria-label="Practice time"
          >
            <span aria-hidden>🔁</span> Practice!
          </motion.button>
        </div>
      )}

      {worlds.map((world) => {
        const unlocked = isWorldUnlocked(world, statuses)
        return (
          <section key={world.id} className={styles.world} data-locked={!unlocked}>
            <h2 className={styles.worldTitle} style={{ background: world.color }}>
              <span aria-hidden>{world.emoji}</span> {world.title}
            </h2>
            <ol className={styles.path}>
              {world.lessons.map((lesson) => {
                const status = statuses.get(lesson.id)!
                const isCurrent = lesson.id === nextLesson
                const x = ZIGZAG[(pathIndex.get(lesson.id) ?? 0) % ZIGZAG.length]
                return (
                  <li
                    key={lesson.id}
                    className={styles.stop}
                    style={{ '--x': `${x}%`, '--world': world.color } as CSSProperties}
                  >
                    <motion.button
                      data-current={isCurrent}
                      type="button"
                      className={styles.node}
                      data-state={status.state}
                      data-boss={Boolean(lesson.isBoss)}
                      onClick={() => open(lesson.id)}
                      whileTap={{ scale: 0.9 }}
                      animate={isCurrent ? { scale: [1, 1.1, 1] } : undefined}
                      transition={isCurrent ? { repeat: Infinity, duration: 1.4 } : undefined}
                      aria-label={`${lesson.title}${status.state === 'locked' ? ', locked' : ''}${
                        status.stars ? `, ${status.stars} stars` : ''
                      }`}
                    >
                      {status.state === 'locked' ? '🔒' : lesson.isBoss ? '👑' : '▶'}
                    </motion.button>
                    {status.state !== 'locked' && status.stars > 0 && (
                      <span className={styles.nodeStars} aria-hidden>
                        {'⭐'.repeat(status.stars)}
                      </span>
                    )}
                    {isCurrent && (
                      <span className={styles.pip} aria-hidden>
                        <Mascot mood="happy" size={70} accessory={accessory} />
                      </span>
                    )}
                  </li>
                )
              })}
            </ol>
          </section>
        )
      })}

      {upcomingWorlds.map((w) => (
        <section key={w.id} className={styles.soon}>
          <span aria-hidden>{w.emoji}</span> {w.title}
          <small>Coming soon</small>
        </section>
      ))}
    </main>
  )
}
