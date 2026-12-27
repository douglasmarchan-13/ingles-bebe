import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { Mascot } from '../../components/Mascot.tsx'
import { BigButton } from '../../components/BigButton.tsx'
import { Confetti } from '../../components/Confetti.tsx'
import { sfx } from '../../audio/sfx.ts'
import { sayPhrase, wait } from '../../games/speech.ts'
import type { Lesson, World } from '../../content/types.ts'
import { worlds } from '../../content/index.ts'
import { MAX_STARS, type Stars } from '../../engine/scoring.ts'
import { accessoryName, type AccessoryId, type Sticker } from '../../rewards/rewards.ts'
import { StickerArt } from '../../rewards/StickerArt.tsx'
import styles from './LessonScreen.module.css'

function nextLesson(world: World, lesson: Lesson): Lesson | null {
  const i = world.lessons.findIndex((l) => l.id === lesson.id)
  if (i + 1 < world.lessons.length) return world.lessons[i + 1]
  const w = worlds.findIndex((x) => x.id === world.id)
  return worlds[w + 1]?.lessons[0] ?? null
}

export interface CelebrationProps {
  world: World
  lesson: Lesson
  stars: Stars
  /** Aprobada: puede seguir. Si no, hay que repetir la misma lección. */
  passed: boolean
  /** Sticker ganado (solo la primera vez que se aprueba la lección). */
  sticker: Sticker | null
  /** Ropa de Pip desbloqueada con estas estrellas. */
  accessories: AccessoryId[]
  /** Lo que Pip lleva puesto ahora. */
  accessory: AccessoryId | null
  /** Volver a jugar la misma lección. */
  onRetry: () => void
}

/**
 * Fin de la lección: estrellas una por una y premios. Si aprobó, confeti y paso
 * a la siguiente; si no, Pip anima a repetirla (sin tono de castigo).
 */
export function Celebration({
  world,
  lesson,
  stars,
  passed,
  sticker,
  accessories,
  accessory,
  onRetry,
}: CelebrationProps) {
  const navigate = useNavigate()
  const next = passed ? nextLesson(world, lesson) : null
  const title = !passed ? 'Try again!' : lesson.isBoss ? 'New world!' : 'You did it!'
  const prizesAt = 0.9 + stars * 0.45
  const newAccessory = accessories.at(-1) ?? null

  useEffect(() => {
    let cancelled = false
    if (passed) sfx.fanfare()
    const timers = Array.from({ length: stars }, (_, i) => setTimeout(() => sfx.star(), 700 + i * 450))
    void (async () => {
      await sayPhrase(
        !passed ? 'Good try! Play again!' : lesson.isBoss ? 'You are a star! New world!' : 'You did it!',
      )
      await wait(prizesAt * 1000)
      if (cancelled) return
      if (sticker) await sayPhrase('A new sticker!')
      if (newAccessory && !cancelled) await sayPhrase(`Pip has a new ${accessoryName(newAccessory)}!`)
    })()
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
    }
  }, [stars, passed, lesson.isBoss, prizesAt, sticker, newAccessory])

  return (
    <section className={styles.celebration}>
      <Mascot mood={passed ? 'cheer' : 'happy'} size={160} accessory={newAccessory ?? accessory} />
      <h1 className={styles.title}>{title}</h1>
      <div className={styles.bigStars} aria-label={`${stars} of ${MAX_STARS} stars`}>
        {Array.from({ length: MAX_STARS }, (_, i) => i + 1).map((n) => (
          <motion.span
            key={n}
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: n <= stars ? 1 : 0.8, rotate: 0 }}
            transition={{ delay: 0.6 + n * 0.45, type: 'spring', stiffness: 300, damping: 12 }}
            data-earned={n <= stars}
          >
            ⭐
          </motion.span>
        ))}
      </div>
      {(sticker || newAccessory) && (
        <motion.div
          className={styles.prizes}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: prizesAt, type: 'spring', stiffness: 260, damping: 14 }}
        >
          {sticker && (
            <div className={styles.prize} aria-label="New sticker">
              <StickerArt sticker={sticker} size={84} />
            </div>
          )}
          {newAccessory && (
            <div className={styles.prize} aria-label={`New for Pip: ${accessoryName(newAccessory)}`}>
              <Mascot mood="happy" size={84} idle={false} accessory={newAccessory} />
            </div>
          )}
        </motion.div>
      )}
      <div className={styles.actions}>
        <BigButton color="sky" onPress={() => navigate('/play', { replace: true })} label="Back to the map">
          🗺️
        </BigButton>
        {!passed && (
          <BigButton color="grass" size="lg" onPress={onRetry} label="Try again">
            🔁
          </BigButton>
        )}
        {next && (
          <BigButton
            color="grass"
            size="lg"
            onPress={() => navigate(`/play/lesson/${next.id}`, { replace: true })}
            label="Next lesson"
          >
            ▶
          </BigButton>
        )}
      </div>
      {passed && <Confetti burst={1} pieces={40} />}
    </section>
  )
}
