import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { WordArt } from '../art/WordArt.tsx'
import { sfx } from '../audio/sfx.ts'
import { canListen, listenOnce, stopListening } from '../audio/listen.ts'
import { saidWord, strictnessForWorld } from '../audio/match.ts'
import { stopSpeaking } from '../audio/voice.ts'
import { praise, sayPhrase, sayWord, wait, wordById } from './speech.ts'
import { useLessonStage } from './useCelebrate.ts'
import type { GameProps } from './types.ts'
import styles from './games.module.css'

/** Pausa tras hablar antes de abrir el micrófono: que no corte la voz ni la escuche. */
export const MIC_DELAY_MS = 450

type Phase = 'checking' | 'modeling' | 'ready' | 'listening' | 'blocked'

/**
 * "Say it!": primero el niño escucha la palabra (dos veces, despacio), luego
 * el micrófono se abre solo y la repite. Solo avanza si lo que dijo se parece
 * a la palabra (ver match.ts); si no, la vuelve a escuchar y lo intenta otra
 * vez. 🔊 repite la palabra cuando quiera.
 *
 * Única excepción: si el teléfono no tiene reconocimiento de voz, la ronda se
 * salta sola (sin estrellas), porque el niño no tendría forma de pasarla.
 */
export function SayItGame({ world, round, onFinish }: GameProps<'say-it'>) {
  const word = wordById(world, round.word)
  const { setPip, confetti } = useLessonStage()
  const [phase, setPhase] = useState<Phase>('checking')
  /** Solo en desarrollo: lo que entendió el teléfono, para afinar match.ts. */
  const [heardText, setHeardText] = useState('')
  const finished = useRef(false)
  const tries = useRef(0)
  const alive = useRef(true)
  /** Cambia cada vez que se interrumpe: los resultados de una escucha vieja se ignoran. */
  const session = useRef(0)
  const latest = useRef<{
    model: (intro: string) => Promise<boolean>
    listen: () => Promise<void>
    succeed: (firstTry: boolean, scored: boolean) => Promise<void>
    setPip: ReturnType<typeof useLessonStage>['setPip']
  }>(null!)

  const current = useCallback(
    (id: number) => alive.current && !finished.current && session.current === id,
    [],
  )

  /** La voz dice la palabra para que el niño la imite. Devuelve false si la interrumpieron. */
  const model = useCallback(
    async (intro: string) => {
      const id = ++session.current
      stopListening()
      setPhase('modeling')
      setPip('happy')
      await sayPhrase(intro)
      if (!current(id)) return false
      await sayWord(world, word)
      if (!current(id)) return false
      await wait(500)
      if (!current(id)) return false
      await sayWord(world, word)
      if (!current(id)) return false
      await wait(250)
      await sayPhrase('Your turn!')
      if (!current(id)) return false
      await wait(MIC_DELAY_MS)
      return current(id)
    },
    [current, setPip, world, word],
  )

  const succeed = useCallback(
    async (firstTry: boolean, scored: boolean) => {
      if (finished.current) return
      finished.current = true
      session.current++
      stopListening()
      if (scored) {
        sfx.correct()
        confetti()
        setPip('cheer')
        await praise()
        await wait(300)
      }
      onFinish({ firstTry, scored })
    },
    [confetti, onFinish, setPip],
  )

  const listen = useCallback(async () => {
    if (finished.current) return
    const id = ++session.current
    stopSpeaking()
    setPhase('listening')
    setPip('thinking')
    const result = await listenOnce()
    if (!current(id)) return

    if (result.status === 'unavailable') return succeed(false, false)
    if (result.status === 'denied') {
      setPhase('blocked')
      setPip('sleepy')
      await sayPhrase('Ask a grown-up to turn on the microphone.')
      return
    }

    tries.current += 1
    if (import.meta.env.DEV)
      setHeardText(result.status === 'heard' ? result.transcripts.join(' · ') : '(nothing)')
    if (
      result.status === 'heard' &&
      saidWord(result.transcripts, word, strictnessForWorld(world.id), world.words)
    ) {
      return succeed(tries.current === 1, true)
    }

    if (result.status === 'heard') {
      // Dijo otra cosa: escucha la palabra otra vez y vuelve a intentarlo solo.
      sfx.almost()
      if (await latest.current.model('Almost! Listen again.')) void latest.current.listen()
      return
    }
    // No se oyó nada: esperamos a que toque el micrófono.
    setPhase('ready')
    setPip('happy')
    await sayPhrase("I can't hear you. Tap the microphone and say it loud!")
  }, [current, setPip, succeed, word, world.id, world.words])

  useLayoutEffect(() => {
    latest.current = { model, listen, succeed, setPip }
  })

  // Arranque, una sola vez por palabra: escuchar la palabra y luego abrir el micrófono.
  useEffect(() => {
    alive.current = true
    void (async () => {
      const [ok, heard] = await Promise.all([canListen(), latest.current.model('Listen!')])
      if (!alive.current || finished.current) return
      if (!ok) return void latest.current.succeed(false, false)
      if (heard) void latest.current.listen() // si lo interrumpieron, sigue quien interrumpió
    })()
    return () => {
      alive.current = false
      stopListening()
      stopSpeaking()
    }
  }, [word.id])

  /** 🔊 o tocar el dibujo: corta lo que esté pasando, repite la palabra y vuelve a escuchar. */
  const hearAgain = async () => {
    if (finished.current || phase === 'checking') return
    sfx.tap()
    const wasBlocked = phase === 'blocked'
    if (await model('Listen!')) {
      if (wasBlocked) setPhase('blocked')
      else void listen()
    }
  }

  const hint =
    phase === 'listening'
      ? 'Your turn… say it!'
      : phase === 'modeling'
        ? 'Listen…'
        : phase === 'blocked'
          ? 'The microphone is off'
          : phase === 'ready'
            ? 'Tap 🎤 and say it'
            : ''

  return (
    <div className={styles.game}>
      <motion.button
        type="button"
        className={styles.artButton}
        onClick={() => void hearAgain()}
        initial={{ scale: 0 }}
        animate={{ scale: phase === 'modeling' ? [1, 1.06, 1] : 1 }}
        transition={phase === 'modeling' ? { repeat: Infinity, duration: 0.9 } : undefined}
        whileTap={{ scale: 0.92 }}
        aria-label={`Hear ${word.text} again`}
      >
        <WordArt worldId={world.id} word={word} size={170} />
      </motion.button>
      <p className={styles.word}>{word.text}</p>

      <div className={styles.sayButtons}>
        <button
          type="button"
          className={styles.hearAgain}
          data-active={phase === 'modeling'}
          onClick={() => void hearAgain()}
          disabled={phase === 'checking'}
          aria-label="Listen again"
        >
          🔊
        </button>
        <button
          type="button"
          className={styles.mic}
          data-listening={phase === 'listening'}
          onClick={() => {
            sfx.tap()
            void listen()
          }}
          disabled={phase === 'checking' || phase === 'modeling' || phase === 'listening'}
          aria-label={phase === 'listening' ? 'Listening' : 'Tap and say the word'}
        >
          🎤
        </button>
      </div>
      <p className={styles.hintText} aria-live="polite">
        {hint}
      </p>
      {import.meta.env.DEV && heardText && <p className={styles.hintText}>dev — heard: {heardText}</p>}
    </div>
  )
}
