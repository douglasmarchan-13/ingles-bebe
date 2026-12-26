import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useAnimationControls } from 'motion/react'
import { WordArt } from '../art/WordArt.tsx'
import { sfx } from '../audio/sfx.ts'
import { praise, prompt, sayPhrase, sayWord, wait, wordById } from './speech.ts'
import { useLessonStage } from './useCelebrate.ts'
import type { GameProps } from './types.ts'
import type { Word } from '../content/types.ts'
import styles from './games.module.css'

/** Errores antes de que el dibujo correcto empiece a brillar como pista. */
export const HINT_AFTER = 2

/** "Where is red?": escucha la palabra y toca el dibujo correcto. */
export function ListenTapGame({ world, round, onFinish }: GameProps<'listen-tap'>) {
  const target = wordById(world, round.target)
  const { setPip, confetti } = useLessonStage()
  const [misses, setMisses] = useState(0)
  const [won, setWon] = useState(false)
  const finished = useRef(false)

  const ask = useCallback(() => prompt(world, 'Where is', target), [world, target])

  useEffect(() => {
    setPip('happy')
    void ask()
  }, [ask, setPip])

  const choose = async (id: string) => {
    if (finished.current) return
    if (id === round.target) {
      finished.current = true
      setWon(true)
      sfx.correct()
      confetti()
      setPip('cheer')
      await praise()
      await wait(300)
      onFinish({ firstTry: misses === 0, scored: true })
      return
    }
    // Error: momento de enseñar ("That's blue!") y volver a preguntar.
    sfx.almost()
    setPip('thinking')
    setMisses((m) => m + 1)
    await sayPhrase("That's")
    await sayWord(world, wordById(world, id))
    if (!finished.current) await ask()
  }

  return (
    <div className={styles.game}>
      <button type="button" className={styles.speaker} onClick={() => void ask()} aria-label="Listen again">
        🔊
      </button>
      <div className={styles.options} data-count={round.options.length}>
        {round.options.map((id) => (
          <Option
            key={id}
            worldId={world.id}
            word={wordById(world, id)}
            isTarget={id === round.target}
            correct={won && id === round.target}
            hint={!won && misses >= HINT_AFTER && id === round.target}
            onChoose={() => void choose(id)}
          />
        ))}
      </div>
    </div>
  )
}

function Option({
  worldId,
  word,
  isTarget,
  correct,
  hint,
  onChoose,
}: {
  worldId: string
  word: Word
  isTarget: boolean
  correct: boolean
  hint: boolean
  onChoose: () => void
}) {
  const controls = useAnimationControls()
  const press = () => {
    onChoose()
    // Pequeño "no-no" con la cabeza si no es la correcta.
    if (!isTarget) void controls.start({ rotate: [0, -6, 6, -4, 0], transition: { duration: 0.4 } })
  }
  return (
    <motion.button
      type="button"
      className={styles.option}
      data-state={correct ? 'correct' : undefined}
      data-hint={hint}
      onClick={press}
      animate={correct ? { scale: [1, 1.15, 1.05] } : controls}
      whileTap={{ scale: 0.9 }}
      aria-label={word.text}
    >
      <WordArt worldId={worldId} word={word} size={120} />
    </motion.button>
  )
}
