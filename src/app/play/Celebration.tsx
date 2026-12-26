import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { Mascot } from '../../components/Mascot.tsx'
import { BigButton } from '../../components/BigButton.tsx'
import { Confetti } from '../../components/Confetti.tsx'
import { sfx } from '../../audio/sfx.ts'
import { sayPhrase } from '../../games/speech.ts'
import type { Lesson, World } from '../../content/types.ts'
import { worlds } from '../../content/index.ts'
import type { Stars } from '../../engine/scoring.ts'
import styles from './LessonScreen.module.css'

function nextLesson(world: World, lesson: Lesson): Lesson | null {
  const i = world.lessons.findIndex((l) => l.id === lesson.id)
  if (i + 1 < world.lessons.length) return world.lessons[i + 1]
  const w = worlds.findIndex((x) => x.id === world.id)
  return worlds[w + 1]?.lessons[0] ?? null
}

/** Fin de la lección: estrellas una por una, confeti y fanfarria. */
export function Celebration({ world, lesson, stars }: { world: World; lesson: Lesson; stars: Stars }) {
  const navigate = useNavigate()
  const next = nextLesson(world, lesson)

  useEffect(() => {
    sfx.fanfare()
    const timers = Array.from({ length: stars }, (_, i) => setTimeout(() => sfx.star(), 700 + i * 450))
    void sayPhrase(lesson.isBoss ? 'You are a star! New world!' : 'You did it!')
    return () => timers.forEach(clearTimeout)
  }, [stars, lesson.isBoss])

  return (
    <section className={styles.celebration}>
      <Mascot mood="cheer" size={180} />
      <h1 className={styles.title}>{lesson.isBoss ? 'New world!' : 'You did it!'}</h1>
      <div className={styles.bigStars} aria-label={`${stars} of 3 stars`}>
        {[1, 2, 3].map((n) => (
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
      <div className={styles.actions}>
        <BigButton color="sky" onPress={() => navigate('/play', { replace: true })} label="Back to the map">
          🗺️
        </BigButton>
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
      <Confetti burst={1} pieces={40} />
    </section>
  )
}
