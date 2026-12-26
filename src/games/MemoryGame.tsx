import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { motion } from 'motion/react'
import { WordArt } from '../art/WordArt.tsx'
import { sfx } from '../audio/sfx.ts'
import { praise, sayPhrase, sayWord, wait, wordById } from './speech.ts'
import { useLessonStage } from './useCelebrate.ts'
import type { GameProps } from './types.ts'
import styles from './games.module.css'

/**
 * Memoria: voltea dos cartas iguales. Cada carta dice su palabra al
 * voltearse, así el juego asocia sonido e imagen todo el tiempo.
 */
export function MemoryGame({ world, round, onFinish }: GameProps<'memory'>) {
  const { setPip, confetti } = useLessonStage()
  const [up, setUp] = useState<number[]>([])
  const [matched, setMatched] = useState<ReadonlySet<number>>(new Set())
  const [mistakes, setMistakes] = useState(0)
  const busy = useRef(false)
  const finished = useRef(false)
  const pairs = round.cards.length / 2

  useEffect(() => {
    setPip('happy')
    void sayPhrase('Find the pairs!')
  }, [setPip])

  const flip = async (index: number) => {
    if (busy.current || finished.current || up.includes(index) || matched.has(index)) return
    sfx.flip()
    const word = wordById(world, round.cards[index])
    void sayWord(world, word)

    if (up.length === 0) {
      setUp([index])
      return
    }

    const first = up[0]
    setUp([first, index])
    busy.current = true
    await wait(700)

    if (round.cards[first] === round.cards[index]) {
      const next = new Set(matched).add(first).add(index)
      setMatched(next)
      setUp([])
      busy.current = false
      sfx.correct()
      setPip('cheer')
      if (next.size === round.cards.length) {
        finished.current = true
        confetti()
        await praise()
        await wait(300)
        onFinish({ firstTry: mistakes <= pairs, scored: true })
      }
      return
    }

    setMistakes((m) => m + 1)
    setPip('thinking')
    await wait(400)
    setUp([])
    busy.current = false
  }

  const cols = round.cards.length <= 6 ? 3 : 4

  return (
    <div className={styles.game}>
      <div className={styles.cards} style={{ '--cols': cols } as CSSProperties}>
        {round.cards.map((id, i) => {
          const isUp = up.includes(i) || matched.has(i)
          return (
            <motion.button
              key={i}
              type="button"
              className={styles.card}
              data-up={isUp}
              data-matched={matched.has(i)}
              onClick={() => void flip(i)}
              aria-label={isUp ? wordById(world, id).text : 'Hidden card'}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.05, type: 'spring', stiffness: 300, damping: 18 }}
              whileTap={{ scale: 0.92 }}
            >
              <span className={styles.cardInner}>
                <span className={`${styles.cardFace} ${styles.cardBack}`}>⭐</span>
                <span className={`${styles.cardFace} ${styles.cardFront}`}>
                  <WordArt worldId={world.id} word={wordById(world, id)} size={76} />
                </span>
              </span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
