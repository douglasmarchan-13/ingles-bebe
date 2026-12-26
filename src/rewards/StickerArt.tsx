import { WordArt } from '../art/WordArt.tsx'
import type { Sticker } from './rewards.ts'
import styles from './rewards.module.css'

/**
 * Un sticker "troquelado": borde blanco, color del mundo y el dibujo de la
 * palabra. El de la lección jefe es el trofeo del mundo.
 */
export function StickerArt({
  sticker,
  size = 96,
  locked = false,
}: {
  sticker: Sticker
  size?: number
  locked?: boolean
}) {
  const word = sticker.wordId ? sticker.world.words.find((w) => w.id === sticker.wordId) : undefined
  return (
    <span
      className={styles.sticker}
      data-locked={locked}
      data-boss={!word}
      style={{ width: size, height: size, background: locked ? undefined : sticker.world.color }}
    >
      {locked ? (
        <span className={styles.mystery} aria-hidden>
          ?
        </span>
      ) : word ? (
        <WordArt worldId={sticker.world.id} word={word} size={size * 0.78} />
      ) : (
        <span className={styles.trophy} style={{ fontSize: size * 0.42 }} aria-hidden>
          🏆<small>{sticker.world.emoji}</small>
        </span>
      )}
    </span>
  )
}
