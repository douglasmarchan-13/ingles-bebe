import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { WordArt } from '../art/WordArt.tsx'
import { BigButton } from '../components/BigButton.tsx'
import { sfx } from '../audio/sfx.ts'
import { canListen, listenOnce, stopListening } from '../audio/listen.ts'
import { saidWord } from '../audio/match.ts'
import { stopSpeaking } from '../audio/voice.ts'
import { praise, prompt, sayPhrase, wait, wordById } from './speech.ts'
import { useLessonStage } from './useCelebrate.ts'
import type { GameProps } from './types.ts'
import styles from './games.module.css'

/** Tras tantos intentos, cualquier palabra dicha cuenta: premiamos el esfuerzo. */
export const ACCEPT_ANY_AFTER = 2

type Phase = 'checking' | 'ready' | 'listening' | 'fallback'

/**
 * "Say it!": la voz dice la palabra y el niño la repite al micrófono.
 * Si el teléfono no puede escuchar (o no hay permiso), aparece "I said it!"
 * para que un adulto confirme: nunca se bloquea el avance.
 */
export function SayItGame({ world, round, onFinish }: GameProps<'say-it'>) {
  const word = wordById(world, round.word)
  const { setPip, confetti } = useLessonStage()
  const [phase, setPhase] = useState<Phase>('checking')
  const [tries, setTries] = useState(0)
  const finished = useRef(false)

  const ask = useCallback(() => prompt(world, 'Can you say', word), [world, word])

  useEffect(() => {
    let cancelled = false
    setPip('happy')
    void canListen().then((ok) => {
      if (!cancelled) setPhase(ok ? 'ready' : 'fallback')
    })
    void ask()
    return () => {
      cancelled = true
      stopListening()
    }
  }, [ask, setPip])

  const succeed = async (firstTry: boolean, scored: boolean) => {
    if (finished.current) return
    finished.current = true
    sfx.correct()
    confetti()
    setPip('cheer')
    await praise()
    await wait(300)
    onFinish({ firstTry, scored })
  }

  const listen = async () => {
    if (phase !== 'ready' || finished.current) return
    stopSpeaking()
    sfx.tap()
    setPhase('listening')
    setPip('thinking')
    const result = await listenOnce()
    if (finished.current) return

    if (result.status === 'unavailable' || result.status === 'denied') {
      setPhase('fallback')
      return
    }

    const attempt = tries + 1
    setTries(attempt)
    if (result.status === 'heard') {
      if (saidWord(result.transcripts, word)) return succeed(attempt === 1, true)
      if (attempt > ACCEPT_ANY_AFTER) return succeed(false, true)
      setPhase('ready')
      sfx.almost()
      await sayPhrase('Almost! Say it again!')
      await ask()
      return
    }

    // No escuchó nada.
    setPhase(attempt > ACCEPT_ANY_AFTER ? 'fallback' : 'ready')
    await sayPhrase("I can't hear you. Say it loud!")
  }

  return (
    <div className={styles.game}>
      <motion.button
        type="button"
        className={styles.artButton}
        onClick={() => void ask()}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileTap={{ scale: 0.92 }}
        aria-label={`Hear ${word.text} again`}
      >
        <WordArt worldId={world.id} word={word} size={170} />
      </motion.button>
      <p className={styles.word}>{word.text}</p>

      {phase === 'fallback' ? (
        <BigButton color="sun" onPress={() => void succeed(true, false)} label="I said it!">
          ⭐ I said it!
        </BigButton>
      ) : (
        <button
          type="button"
          className={styles.mic}
          data-listening={phase === 'listening'}
          onClick={() => void listen()}
          disabled={phase === 'checking'}
          aria-label={phase === 'listening' ? 'Listening' : 'Tap and say the word'}
        >
          🎤
        </button>
      )}
    </div>
  )
}
