import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { Mascot, type MascotMood } from '../../components/Mascot.tsx'
import { Confetti } from '../../components/Confetti.tsx'
import { roundWords, type Round } from '../../engine/rounds.ts'
import type { RoundOutcome } from '../../engine/scoring.ts'
import { stopSpeaking } from '../../audio/voice.ts'
import { LessonStageContext, type LessonStage } from '../../games/useCelebrate.ts'
import type { GameResult } from '../../games/types.ts'
import type { World } from '../../content/types.ts'
import type { AccessoryId } from '../../rewards/rewards.ts'
import { IntroGame } from '../../games/IntroGame.tsx'
import { ListenTapGame } from '../../games/ListenTapGame.tsx'
import { PopBalloonsGame } from '../../games/PopBalloonsGame.tsx'
import { MemoryGame } from '../../games/MemoryGame.tsx'
import { SayItGame } from '../../games/SayItGame.tsx'
import { DragDropGame } from '../../games/DragDropGame.tsx'
import { CountGame } from '../../games/CountGame.tsx'
import { AnimalSoundGame } from '../../games/AnimalSoundGame.tsx'
import { SimonSaysGame } from '../../games/SimonSaysGame.tsx'
import { PaintGame } from '../../games/PaintGame.tsx'
import { SongGame } from '../../games/SongGame.tsx'
import { BuildSentenceGame } from '../../games/BuildSentenceGame.tsx'
import styles from './LessonScreen.module.css'

export interface PlayRound {
  world: World
  round: Round
}

function GameFor({
  world,
  round,
  onFinish,
}: PlayRound & { onFinish: (r: GameResult) => void }): ReactElement {
  switch (round.kind) {
    case 'intro':
      return <IntroGame world={world} round={round} onFinish={onFinish} />
    case 'listen-tap':
      return <ListenTapGame world={world} round={round} onFinish={onFinish} />
    case 'pop-balloons':
      return <PopBalloonsGame world={world} round={round} onFinish={onFinish} />
    case 'memory':
      return <MemoryGame world={world} round={round} onFinish={onFinish} />
    case 'say-it':
      return <SayItGame world={world} round={round} onFinish={onFinish} />
    case 'drag-drop':
      return <DragDropGame world={world} round={round} onFinish={onFinish} />
    case 'count':
      return <CountGame world={world} round={round} onFinish={onFinish} />
    case 'animal-sound':
      return <AnimalSoundGame world={world} round={round} onFinish={onFinish} />
    case 'simon-says':
      return <SimonSaysGame world={world} round={round} onFinish={onFinish} />
    case 'paint':
      return <PaintGame world={world} round={round} onFinish={onFinish} />
    case 'song':
      return <SongGame world={world} round={round} onFinish={onFinish} />
    case 'build-sentence':
      return <BuildSentenceGame world={world} round={round} onFinish={onFinish} />
  }
}

interface RoundPlayerProps {
  rounds: PlayRound[]
  /** Color del encabezado (el del mundo; el repaso usa el suyo). */
  color: string
  /** Al terminar la última ronda. Al resolverse se muestra `done`. */
  onComplete: (outcomes: RoundOutcome[]) => Promise<void>
  /** La celebración, una vez guardado el resultado. */
  done: ReactNode | null
  accessory?: AccessoryId | null
}

/** Juega una secuencia de minijuegos con barra de progreso y Pip animando. */
export function RoundPlayer({ rounds, color, onComplete, done, accessory }: RoundPlayerProps) {
  const navigate = useNavigate()
  const [index, setIndex] = useState(0)
  const [saving, setSaving] = useState(false)
  const outcomes = useRef<RoundOutcome[]>([])

  const [pip, setPip] = useState<MascotMood>('happy')
  const [burst, setBurst] = useState(0)
  const stage = useMemo<LessonStage>(() => ({ setPip, confetti: () => setBurst((b) => b + 1) }), [])

  useEffect(() => () => stopSpeaking(), [])

  const finishRound = useCallback(
    (result: GameResult) => {
      outcomes.current.push({ words: roundWords(rounds[index].round), ...result })
      if (index + 1 < rounds.length) {
        setIndex(index + 1)
        return
      }
      setSaving(true)
      void onComplete(outcomes.current)
    },
    [rounds, index, onComplete],
  )

  const finished = done !== null
  const progress = finished || saving ? 1 : index / rounds.length
  const current = rounds[index]

  return (
    <LessonStageContext.Provider value={stage}>
      <main className={styles.screen} style={{ '--world': color } as CSSProperties}>
        <header className={styles.header}>
          <button
            type="button"
            className={styles.close}
            onClick={() => navigate('/play')}
            aria-label="Back to the map"
          >
            ✕
          </button>
          <div
            className={styles.progress}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
          >
            <motion.div className={styles.progressFill} animate={{ width: `${progress * 100}%` }} />
          </div>
        </header>

        {finished
          ? done
          : !saving &&
            current && (
              <GameFor key={index} world={current.world} round={current.round} onFinish={finishRound} />
            )}

        {!finished && (
          <div className={styles.pip} aria-hidden>
            <Mascot mood={pip} size={96} accessory={accessory} />
          </div>
        )}
        <Confetti burst={burst} />
      </main>
    </LessonStageContext.Provider>
  )
}
