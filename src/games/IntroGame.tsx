import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { WordArt } from '../art/WordArt.tsx'
import { BigButton } from '../components/BigButton.tsx'
import { sfx } from '../audio/sfx.ts'
import { sayWord, wait, wordById } from './speech.ts'
import { useLessonStage } from './useCelebrate.ts'
import type { GameProps } from './types.ts'
import styles from './games.module.css'

/**
 * Presentación animada de una palabra (el "video" de cada lección):
 * el dibujo entra rebotando, la voz dice la palabra dos veces y Pip celebra.
 */
export function IntroGame({ world, round, onFinish }: GameProps<'intro'>) {
  const word = wordById(world, round.word)
  const { setPip } = useLessonStage()
  const [ready, setReady] = useState(false)
  const finished = useRef(false)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      setPip('happy')
      await wait(450)
      if (cancelled) return
      await sayWord(world, word)
      await wait(500)
      if (cancelled) return
      await sayWord(world, word)
      if (cancelled) return
      setPip('cheer')
      setReady(true)
    })()
    return () => {
      cancelled = true
    }
  }, [world, word, setPip])

  const next = () => {
    if (finished.current) return
    finished.current = true
    sfx.tap()
    onFinish({ firstTry: true, scored: false })
  }

  return (
    <div className={styles.game}>
      <motion.button
        type="button"
        className={styles.artButton}
        onClick={() => void sayWord(world, word)}
        initial={{ scale: 0, rotate: -15 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 14 }}
        whileTap={{ scale: 0.92 }}
        aria-label={`Hear ${word.text} again`}
      >
        <WordArt worldId={world.id} word={word} size={200} />
      </motion.button>
      <motion.p
        className={styles.word}
        data-long={word.text.length > 9}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        {word.text}
      </motion.p>
      <motion.div
        animate={{ opacity: ready ? 1 : 0.35, scale: ready ? [1, 1.08, 1] : 1 }}
        transition={ready ? { repeat: Infinity, duration: 1.2 } : undefined}
      >
        <BigButton color="grass" onPress={next} label="Next">
          ▶
        </BigButton>
      </motion.div>
    </div>
  )
}
