import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { WordArt } from '../art/WordArt.tsx'
import { sfx } from '../audio/sfx.ts'
import type { Word } from '../content/types.ts'
import { praise, prompt, sayPhrase, sayWord, wait, wordById } from './speech.ts'
import { HINT_AFTER } from './ListenTapGame.tsx'
import { useLessonStage } from './useCelebrate.ts'
import type { GameProps } from './types.ts'
import styles from './games.module.css'

/** "Pop the red balloons!": revienta solo los globos que se nombran. */
export function PopBalloonsGame({ world, round, onFinish }: GameProps<'pop-balloons'>) {
  const target = wordById(world, round.target)
  const { setPip, confetti } = useLessonStage()
  const [popped, setPopped] = useState<ReadonlySet<number>>(new Set())
  const [misses, setMisses] = useState(0)
  const finished = useRef(false)
  const totalTargets = round.balloons.filter((b) => b === round.target).length
  const poppedTargets = [...popped].filter((i) => round.balloons[i] === round.target).length

  const ask = useCallback(() => prompt(world, 'Pop the balloons:', target), [world, target])

  useEffect(() => {
    setPip('happy')
    void ask()
  }, [ask, setPip])

  const tap = async (index: number) => {
    if (finished.current || popped.has(index)) return
    const id = round.balloons[index]
    if (id !== round.target) {
      sfx.almost()
      setPip('thinking')
      setMisses((m) => m + 1)
      await sayPhrase("That's")
      await sayWord(world, wordById(world, id))
      return
    }
    sfx.pop()
    const next = new Set(popped).add(index)
    setPopped(next)
    const done = [...next].filter((i) => round.balloons[i] === round.target).length === totalTargets
    if (!done) {
      void sayWord(world, target)
      return
    }
    finished.current = true
    sfx.correct()
    confetti()
    setPip('cheer')
    await praise()
    await wait(300)
    onFinish({ firstTry: misses === 0, scored: true })
  }

  return (
    <div className={styles.game}>
      <button type="button" className={styles.speaker} onClick={() => void ask()} aria-label="Listen again">
        🔊
      </button>
      <div className={styles.counter} aria-label={`${poppedTargets} of ${totalTargets}`}>
        {Array.from({ length: totalTargets }, (_, i) => (
          <span key={i}>{i < poppedTargets ? '⭐' : '☆'}</span>
        ))}
      </div>
      <div className={styles.balloons}>
        {round.balloons.map((id, i) => (
          <div key={i} className={styles.balloon}>
            <AnimatePresence>
              {!popped.has(i) && (
                <motion.button
                  type="button"
                  className={styles.balloon}
                  data-hint={misses >= HINT_AFTER && id === round.target}
                  onClick={() => void tap(i)}
                  aria-label={wordById(world, id).text}
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: [0, -8, 0], opacity: 1 }}
                  exit={{ scale: 1.6, opacity: 0, transition: { duration: 0.18 } }}
                  transition={{
                    y: { repeat: Infinity, duration: 2 + (i % 3) * 0.4, ease: 'easeInOut' },
                    opacity: { duration: 0.3, delay: i * 0.05 },
                  }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Balloon worldId={world.id} word={wordById(world, id)} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  )
}

function Balloon({ worldId, word }: { worldId: string; word: Word }) {
  const fill = word.color ?? '#ffffff'
  const isWhite = fill.toLowerCase() === '#ffffff'
  return (
    <svg width="76" height="112" viewBox="0 0 76 112" aria-hidden>
      <path d="M38 84 Q30 96 40 104 Q48 110 38 112" stroke="#8a94a6" strokeWidth="2" fill="none" />
      <ellipse
        cx="38"
        cy="40"
        rx="32"
        ry="38"
        fill={fill}
        stroke={isWhite ? '#c7d3e0' : 'none'}
        strokeWidth="3"
      />
      <path d="M32 78 L44 78 L38 86 Z" fill={fill} stroke={isWhite ? '#c7d3e0' : 'none'} strokeWidth="2" />
      <ellipse cx="26" cy="24" rx="7" ry="11" fill="#fff" opacity="0.45" transform="rotate(-20 26 24)" />
      {!word.color && (
        <foreignObject x="10" y="12" width="56" height="56">
          <WordArt worldId={worldId} word={word} size={56} />
        </foreignObject>
      )}
    </svg>
  )
}
