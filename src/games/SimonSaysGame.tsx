import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { WordArt } from '../art/WordArt.tsx'
import { BodyFigure, type BodyPartId } from '../art/BodyFigure.tsx'
import { BigButton } from '../components/BigButton.tsx'
import { say } from '../audio/voice.ts'
import { sfx } from '../audio/sfx.ts'
import { HINT_AFTER } from './ListenTapGame.tsx'
import { praise, sayPhrase, sayWord, wait, wordById } from './speech.ts'
import { useLessonStage } from './useCelebrate.ts'
import type { GameProps } from './types.ts'
import type { Word, World } from '../content/types.ts'
import styles from './play4.module.css'
import games from './games.module.css'

/** Segundos que se deja moverse antes de mostrar "I did it!". */
export const MOVE_SECONDS = 3

/** "Simon says…" + la orden de la palabra (cada parte puede tener su MP3). */
async function simonSays(world: World, word: Word): Promise<void> {
  await sayPhrase('Simon says')
  await say(word.command ?? word.text, `${world.id}/${word.id}-command`)
}

/**
 * Simon Says. En "My Body" el niño toca la parte en el dibujo (cuenta para
 * las estrellas). En "Actions" hace el movimiento de verdad y luego toca
 * "I did it!": es una pausa para moverse, no se puede fallar.
 */
export function SimonSaysGame(props: GameProps<'simon-says'>) {
  return props.world.id === 'body' ? <TouchBody {...props} /> : <MoveYourBody {...props} />
}

function TouchBody({ world, round, onFinish }: GameProps<'simon-says'>) {
  const target = wordById(world, round.target)
  const { setPip, confetti } = useLessonStage()
  const [misses, setMisses] = useState(0)
  const [won, setWon] = useState(false)
  const finished = useRef(false)

  const ask = useCallback(() => simonSays(world, target), [world, target])

  useEffect(() => {
    setPip('happy')
    void ask()
  }, [ask, setPip])

  const touch = async (id: BodyPartId) => {
    if (finished.current) return
    if (id === round.target) {
      finished.current = true
      setWon(true)
      sfx.correct()
      confetti()
      setPip('cheer')
      await sayWord(world, target)
      await praise()
      await wait(300)
      onFinish({ firstTry: misses === 0, scored: true })
      return
    }
    sfx.almost()
    setPip('thinking')
    setMisses((m) => m + 1)
    await sayPhrase("That's your")
    await sayWord(world, wordById(world, id))
    if (!finished.current) await ask()
  }

  const parts = round.options.map((id) => ({ id: id as BodyPartId, label: wordById(world, id).text }))

  return (
    <div className={games.game}>
      <button type="button" className={games.speaker} onClick={() => void ask()} aria-label="Listen again">
        🔊
      </button>
      <BodyFigure
        parts={parts}
        onTouch={(id) => void touch(id)}
        hint={!won && misses >= HINT_AFTER ? (round.target as BodyPartId) : null}
        correct={won ? (round.target as BodyPartId) : null}
        size={340}
      />
    </div>
  )
}

function MoveYourBody({ world, round, onFinish }: GameProps<'simon-says'>) {
  const word = wordById(world, round.target)
  const { setPip, confetti } = useLessonStage()
  const [canFinish, setCanFinish] = useState(false)
  const finished = useRef(false)

  useEffect(() => {
    let cancelled = false
    setPip('happy')
    void (async () => {
      await simonSays(world, word)
      if (cancelled) return
      setPip('cheer')
      await wait(MOVE_SECONDS * 1000)
      if (!cancelled) setCanFinish(true)
    })()
    return () => {
      cancelled = true
    }
  }, [world, word, setPip])

  const done = async () => {
    if (finished.current) return
    finished.current = true
    sfx.correct()
    confetti()
    await sayWord(world, word)
    await praise()
    onFinish({ firstTry: true, scored: false })
  }

  return (
    <div className={games.game}>
      <button
        type="button"
        className={games.speaker}
        onClick={() => void simonSays(world, word)}
        aria-label="Listen again"
      >
        🔊
      </button>
      <motion.div
        className={styles.mover}
        animate={{ y: [0, -18, 0], rotate: [0, -4, 4, 0] }}
        transition={{ repeat: Infinity, duration: 0.9 }}
      >
        <WordArt worldId={world.id} word={word} size={220} />
      </motion.div>
      <div className={styles.doneSlot}>
        {canFinish ? (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
            <BigButton color="grass" size="lg" onPress={() => void done()} label="I did it!">
              ✅
            </BigButton>
          </motion.div>
        ) : (
          <MoveTimer seconds={MOVE_SECONDS} />
        )}
      </div>
    </div>
  )
}

/** Anillo que se va llenando mientras el niño se mueve. */
function MoveTimer({ seconds }: { seconds: number }) {
  return (
    <svg width="84" height="84" viewBox="0 0 84 84" aria-hidden>
      <circle cx="42" cy="42" r="34" fill="none" stroke="#dbe4ee" strokeWidth="10" />
      <motion.circle
        cx="42"
        cy="42"
        r="34"
        fill="none"
        stroke="#3fbf4f"
        strokeWidth="10"
        strokeLinecap="round"
        transform="rotate(-90 42 42)"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: seconds + 1.5, ease: 'linear' }}
      />
    </svg>
  )
}
