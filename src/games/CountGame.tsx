import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { sfx } from '../audio/sfx.ts'
import { Basket } from './Basket.tsx'
import { useDropTarget } from './useDropTarget.ts'
import { praise, sayPhrase, sayWord, wait, wordById } from './speech.ts'
import { useLessonStage } from './useCelebrate.ts'
import type { GameProps } from './types.ts'
import styles from './dragdrop.module.css'
import games from './games.module.css'

/** Manzanas de sobra en la mesa, para que tenga que contar y no solo vaciar. */
const EXTRA_APPLES = 2

/**
 * "Put three apples in the basket!": arrastra (o toca) manzanas una por una.
 * La voz cuenta en inglés con cada manzana: "One! Two! Three!".
 */
export function CountGame({ world, round, onFinish }: GameProps<'count'>) {
  const target = wordById(world, round.target)
  const goal = target.value ?? 1
  const { setPip, confetti } = useLessonStage()
  const basket = useDropTarget<HTMLDivElement>()
  const [inBasket, setInBasket] = useState<number[]>([])
  const [hover, setHover] = useState(false)
  const finished = useRef(false)

  const ask = useCallback(async () => {
    await sayPhrase('Put')
    await sayWord(world, target)
    await sayPhrase('apples in the basket!')
  }, [world, target])

  useEffect(() => {
    setPip('happy')
    void ask()
  }, [ask, setPip])

  const numberWord = (n: number) => world.words.find((w) => w.value === n)

  // Ref además del estado: dos toques seguidos no deben perder una manzana.
  const placed = useRef<number[]>([])

  const add = async (apple: number) => {
    if (finished.current || placed.current.includes(apple)) return
    setHover(false)
    const next = [...placed.current, apple]
    placed.current = next
    setInBasket(next)
    sfx.pop()
    const spoken = numberWord(next.length)
    if (next.length < goal) {
      if (spoken) void sayWord(world, spoken)
      return
    }
    finished.current = true
    if (spoken) await sayWord(world, spoken)
    sfx.correct()
    confetti()
    setPip('cheer')
    await praise()
    await wait(300)
    onFinish({ firstTry: true, scored: true })
  }

  const apples = Array.from({ length: goal + EXTRA_APPLES }, (_, i) => i)

  return (
    <div className={styles.area}>
      <button type="button" className={games.speaker} onClick={() => void ask()} aria-label="Listen again">
        🔊
      </button>
      <p className={styles.counter} aria-live="polite">
        {inBasket.length > 0 ? inBasket.length : ''}
      </p>
      <div className={styles.items}>
        {apples.map((i) =>
          inBasket.includes(i) ? null : (
            <motion.button
              key={i}
              type="button"
              className={styles.apple}
              aria-label="Apple"
              drag
              dragSnapToOrigin
              whileDrag={{ scale: 1.15, zIndex: 10 }}
              onDrag={(_, info) => setHover(basket.isOver(info.point))}
              onDragEnd={(_, info) => {
                if (basket.isOver(info.point)) void add(i)
                else setHover(false)
              }}
              onTap={() => void add(i)}
            >
              <Apple />
            </motion.button>
          ),
        )}
      </div>
      <Basket ref={basket.ref} active={hover} label={`Basket with ${inBasket.length} apples`}>
        {inBasket.map((i) => (
          <motion.span key={i} initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <Apple size={40} />
          </motion.span>
        ))}
      </Basket>
    </div>
  )
}

function Apple({ size = 72 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden>
      <path d="M30 14 Q32 6 38 4" stroke="#8a5a36" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M32 10 Q42 4 46 12 Q38 16 32 10 Z" fill="#3fbf4f" />
      <path
        d="M30 18 C20 10 6 16 8 32 C10 48 20 58 30 54 C40 58 50 48 52 32 C54 16 40 10 30 18 Z"
        fill="#ef3e4a"
      />
      <ellipse cx="20" cy="28" rx="5" ry="8" fill="#fff" opacity="0.35" transform="rotate(20 20 28)" />
    </svg>
  )
}
