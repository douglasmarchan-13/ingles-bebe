import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { WordArt } from '../art/WordArt.tsx'
import { sfx } from '../audio/sfx.ts'
import { Basket } from './Basket.tsx'
import { useDropTarget } from './useDropTarget.ts'
import { HINT_AFTER } from './ListenTapGame.tsx'
import { praise, sayPhrase, sayWord, wait, wordById } from './speech.ts'
import { useLessonStage } from './useCelebrate.ts'
import type { GameProps } from './types.ts'
import styles from './dragdrop.module.css'
import games from './games.module.css'

/**
 * "Put the pig in the basket!": arrastra el dibujo correcto a la canasta.
 * Tocar el dibujo también lo lleva (para los más pequeños, arrastrar cuesta).
 */
export function DragDropGame({ world, round, onFinish }: GameProps<'drag-drop'>) {
  const target = wordById(world, round.target)
  const { setPip, confetti } = useLessonStage()
  const basket = useDropTarget<HTMLDivElement>()
  const [placed, setPlaced] = useState(false)
  const [hover, setHover] = useState(false)
  const [misses, setMisses] = useState(0)
  const finished = useRef(false)

  const ask = useCallback(async () => {
    await sayPhrase('Put the')
    await sayWord(world, target)
    await sayPhrase('in the basket!')
  }, [world, target])

  useEffect(() => {
    setPip('happy')
    void ask()
  }, [ask, setPip])

  const drop = async (id: string) => {
    if (finished.current) return
    setHover(false)
    if (id !== round.target) {
      sfx.almost()
      setPip('thinking')
      setMisses((m) => m + 1)
      await sayPhrase("That's")
      await sayWord(world, wordById(world, id))
      if (!finished.current) await ask()
      return
    }
    finished.current = true
    setPlaced(true)
    sfx.correct()
    confetti()
    setPip('cheer')
    await sayWord(world, target)
    await praise()
    await wait(300)
    onFinish({ firstTry: misses === 0, scored: true })
  }

  return (
    <div className={styles.area}>
      <button type="button" className={games.speaker} onClick={() => void ask()} aria-label="Listen again">
        🔊
      </button>
      <div className={styles.items}>
        {round.items.map((id) =>
          placed && id === round.target ? null : (
            <motion.button
              key={id}
              type="button"
              className={styles.item}
              data-hint={misses >= HINT_AFTER && id === round.target}
              aria-label={wordById(world, id).text}
              drag
              dragSnapToOrigin
              dragElastic={0.9}
              whileDrag={{ scale: 1.1, zIndex: 10 }}
              whileTap={{ scale: 0.94 }}
              onDrag={(_, info) => setHover(basket.isOver(info.point))}
              onDragEnd={(_, info) => {
                if (basket.isOver(info.point)) void drop(id)
                else setHover(false)
              }}
              onTap={() => void drop(id)}
            >
              <WordArt worldId={world.id} word={wordById(world, id)} size={96} />
            </motion.button>
          ),
        )}
      </div>
      <Basket ref={basket.ref} active={hover}>
        {placed && (
          <motion.div initial={{ y: -80, scale: 1.2 }} animate={{ y: 0, scale: 1 }}>
            <WordArt worldId={world.id} word={target} size={84} />
          </motion.div>
        )}
      </Basket>
    </div>
  )
}
