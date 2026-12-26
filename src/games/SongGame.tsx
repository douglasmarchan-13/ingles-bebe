import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { WordArt } from '../art/WordArt.tsx'
import { BigButton } from '../components/BigButton.tsx'
import { hasRecordedAudio, say, stopSpeaking } from '../audio/voice.ts'
import { melody, sfx } from '../audio/sfx.ts'
import { lineMelody } from '../audio/songMelody.ts'
import { songById } from '../content/songs.ts'
import { sayWord, wait, wordById } from './speech.ts'
import { useLessonStage } from './useCelebrate.ts'
import type { GameProps } from './types.ts'
import styles from './play4.module.css'
import games from './games.module.css'

/**
 * Canción: suena una melodía, la voz canta (dice) cada línea y los dibujos
 * de esa línea bailan. El niño puede tocar los dibujos para oírlos. No se
 * puede fallar; al terminar aparecen "otra vez" y "seguir".
 */
export function SongGame({ world, round, onFinish }: GameProps<'song'>) {
  const song = songById(round.song)
  const { setPip } = useLessonStage()
  const [line, setLine] = useState(-1)
  const [ended, setEnded] = useState(false)
  const [plays, setPlays] = useState(0)
  const finished = useRef(false)

  useEffect(() => {
    if (!song) return
    let cancelled = false
    setPip('cheer')
    void (async () => {
      const recorded = `songs/${song.id}`
      if (hasRecordedAudio(recorded)) {
        setLine(0)
        await say(song.title, recorded)
      } else {
        for (let i = 0; i < song.lines.length; i++) {
          if (cancelled) return
          setLine(i)
          melody(lineMelody(song.lines[i].text, i))
          await say(song.lines[i].text, `songs/${song.id}-${i + 1}`)
          await wait(350)
        }
      }
      if (cancelled) return
      setLine(-1)
      setEnded(true)
      setPip('happy')
    })()
    return () => {
      cancelled = true
      stopSpeaking()
    }
  }, [song, setPip, plays])

  if (!song) return null
  const allWords = [...new Set(song.lines.flatMap((l) => l.words))]
  const singing = line >= 0 ? song.lines[line] : null

  const again = () => {
    sfx.tap()
    setEnded(false)
    setPlays((p) => p + 1)
  }

  const next = () => {
    if (finished.current) return
    finished.current = true
    sfx.tap()
    onFinish({ firstTry: true, scored: false })
  }

  return (
    <div className={games.game}>
      <h2 className={styles.songTitle}>
        <span aria-hidden>🎵</span> {song.title}
      </h2>
      <div className={styles.singers}>
        {allWords.map((id) => {
          const active = singing?.words.includes(id) ?? false
          const word = wordById(world, id)
          return (
            <motion.button
              key={id}
              type="button"
              className={styles.singer}
              data-active={active}
              animate={active ? { y: [0, -14, 0], rotate: [0, -6, 6, 0] } : { y: 0, rotate: 0 }}
              transition={active ? { repeat: Infinity, duration: 0.6 } : undefined}
              onClick={() => void sayWord(world, word)}
              aria-label={word.text}
            >
              <WordArt worldId={world.id} word={word} size={72} />
            </motion.button>
          )
        })}
      </div>
      <p className={styles.lyric} aria-live="polite">
        {singing?.text ?? ''}
      </p>
      {ended && (
        <motion.div className={styles.songActions} initial={{ scale: 0 }} animate={{ scale: 1 }}>
          <BigButton color="sky" onPress={again} label="Sing again">
            🔁
          </BigButton>
          <BigButton color="grass" size="lg" onPress={next} label="Next">
            ▶
          </BigButton>
        </motion.div>
      )}
    </div>
  )
}
