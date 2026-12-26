import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useAnimationControls } from 'motion/react'
import { WordArt } from '../art/WordArt.tsx'
import { say } from '../audio/voice.ts'
import { sfx } from '../audio/sfx.ts'
import { sentenceTiles } from '../content/validate.ts'
import { HINT_AFTER } from './ListenTapGame.tsx'
import { praise, sayWord, wait, wordById } from './speech.ts'
import { useLessonStage } from './useCelebrate.ts'
import type { GameProps } from './types.ts'
import styles from './play4.module.css'
import games from './games.module.css'

/**
 * Arma la oración: la voz la dice, y el niño toca las palabras en orden.
 * Cada ficha correcta sube a su lugar y se oye; una ficha equivocada se
 * sacude y no pasa nada más.
 */
export function BuildSentenceGame({ world, round, onFinish }: GameProps<'build-sentence'>) {
  const sentence = wordById(world, round.target)
  const answer = sentenceTiles(sentence.text)
  const { setPip, confetti } = useLessonStage()
  // Índices de las fichas ya usadas (pueden repetirse palabras iguales).
  const [used, setUsed] = useState<number[]>([])
  const [misses, setMisses] = useState(0)
  const finished = useRef(false)
  const usedRef = useRef<number[]>([])

  const ask = useCallback(() => sayWord(world, wordById(world, round.target)), [world, round.target])

  useEffect(() => {
    setPip('happy')
    void ask()
  }, [ask, setPip])

  const nextWord = answer[used.length]

  const tap = async (tileIndex: number): Promise<boolean> => {
    if (finished.current || usedRef.current.includes(tileIndex)) return true
    const expected = answer[usedRef.current.length]
    if (round.tiles[tileIndex].toLowerCase() !== expected.toLowerCase()) {
      sfx.almost()
      setPip('thinking')
      setMisses((m) => m + 1)
      return false
    }
    const next = [...usedRef.current, tileIndex]
    usedRef.current = next
    setUsed(next)
    sfx.pop()
    if (next.length < answer.length) {
      setPip('happy')
      void say(expected)
      return true
    }
    finished.current = true
    sfx.correct()
    confetti()
    setPip('cheer')
    await sayWord(world, sentence)
    await praise()
    await wait(300)
    onFinish({ firstTry: misses === 0, scored: true })
    return true
  }

  return (
    <div className={games.game}>
      <button type="button" className={games.speaker} onClick={() => void ask()} aria-label="Listen again">
        🔊
      </button>
      <WordArt worldId={world.id} word={sentence} size={150} />
      <div className={styles.slots} aria-label="Your sentence">
        {answer.map((w, i) => (
          <span key={i} className={styles.slot} data-filled={i < used.length}>
            {i < used.length ? w : ''}
          </span>
        ))}
      </div>
      <div className={styles.tiles}>
        {round.tiles.map((t, i) =>
          used.includes(i) ? (
            <span key={i} className={styles.tileGap} aria-hidden />
          ) : (
            <Tile
              key={i}
              text={t}
              hint={misses >= HINT_AFTER && t.toLowerCase() === nextWord?.toLowerCase()}
              onTap={() => tap(i)}
            />
          ),
        )}
      </div>
    </div>
  )
}

function Tile({ text, hint, onTap }: { text: string; hint: boolean; onTap: () => Promise<boolean> }) {
  const controls = useAnimationControls()
  const press = async () => {
    const ok = await onTap()
    if (!ok) void controls.start({ x: [0, -8, 8, -5, 0], transition: { duration: 0.35 } })
  }
  return (
    <motion.button
      type="button"
      className={styles.tile}
      data-hint={hint}
      animate={controls}
      whileTap={{ scale: 0.9 }}
      onClick={() => void press()}
    >
      {text}
    </motion.button>
  )
}
