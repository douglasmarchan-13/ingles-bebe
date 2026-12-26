import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { WordArt } from '../art/WordArt.tsx'
import { PaintPictureArt } from '../art/PaintArt.tsx'
import { PICTURE_NAMES } from '../art/paintNames.ts'
import { sfx } from '../audio/sfx.ts'
import { HINT_AFTER } from './ListenTapGame.tsx'
import { praise, sayPhrase, sayWord, wait, wordById } from './speech.ts'
import { useLessonStage } from './useCelebrate.ts'
import type { GameProps } from './types.ts'
import styles from './play4.module.css'
import games from './games.module.css'

/**
 * "Paint the fish red!": toca el color y el dibujo se pinta. Si elige otro
 * color, el dibujo se pinta un momento de ese color ("That's blue!") y vuelve
 * a blanco: equivocarse también enseña.
 */
export function PaintGame({ world, round, onFinish }: GameProps<'paint'>) {
  const target = wordById(world, round.target)
  const { setPip, confetti } = useLessonStage()
  const [paint, setPaint] = useState<string | null>(null)
  const [misses, setMisses] = useState(0)
  const [won, setWon] = useState(false)
  const finished = useRef(false)
  const name = PICTURE_NAMES[round.picture]

  const ask = useCallback(async () => {
    await sayPhrase(`Paint the ${name}`)
    await sayWord(world, target)
  }, [world, target, name])

  useEffect(() => {
    setPip('happy')
    void ask()
  }, [ask, setPip])

  const choose = async (id: string) => {
    if (finished.current) return
    const color = wordById(world, id)
    setPaint(color.color ?? null)
    if (id === round.target) {
      finished.current = true
      setWon(true)
      sfx.correct()
      confetti()
      setPip('cheer')
      await sayWord(world, target)
      await praise()
      await wait(400)
      onFinish({ firstTry: misses === 0, scored: true })
      return
    }
    sfx.almost()
    setPip('thinking')
    setMisses((m) => m + 1)
    await sayPhrase("That's")
    await sayWord(world, color)
    if (finished.current) return
    setPaint(null)
    await ask()
  }

  return (
    <div className={games.game}>
      <button type="button" className={games.speaker} onClick={() => void ask()} aria-label="Listen again">
        🔊
      </button>
      <motion.div animate={won ? { scale: [1, 1.12, 1] } : { scale: 1 }}>
        <PaintPictureArt picture={round.picture} color={paint} size={230} label={`A ${name}`} />
      </motion.div>
      <div className={styles.palette}>
        {round.palette.map((id) => (
          <motion.button
            key={id}
            type="button"
            className={styles.paintPot}
            data-hint={!won && misses >= HINT_AFTER && id === round.target}
            whileTap={{ scale: 0.88 }}
            onClick={() => void choose(id)}
            aria-label={wordById(world, id).text}
          >
            <WordArt worldId={world.id} word={wordById(world, id)} size={68} />
          </motion.button>
        ))}
      </div>
    </div>
  )
}
