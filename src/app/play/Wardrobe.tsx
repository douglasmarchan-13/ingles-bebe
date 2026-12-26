import { useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { Mascot } from '../../components/Mascot.tsx'
import { sfx } from '../../audio/sfx.ts'
import { say } from '../../audio/voice.ts'
import { ACCESSORIES, useOutfit, useOutfits, type AccessoryId } from '../../rewards/rewards.ts'
import { useActiveChild } from '../../state/session.ts'
import { useChildProgress } from './useChildProgress.ts'
import styles from './Rewards.module.css'

/** El ropero de Pip: con estrellas se desbloquea ropa para vestirlo. */
export function Wardrobe() {
  const navigate = useNavigate()
  const child = useActiveChild()
  const { loaded, stars } = useChildProgress(child?.id)
  const wearing = useOutfit(child?.id, stars)
  const wear = useOutfits((s) => s.wear)
  if (!child || !loaded) return null

  const choose = (id: AccessoryId | null, unlocked: boolean, needed: number) => {
    if (!unlocked) {
      sfx.almost()
      void say(`${needed} stars!`)
      return
    }
    sfx.correct()
    wear(child.id, id === wearing ? null : id)
  }

  return (
    <main className={styles.screen}>
      <header className={styles.header}>
        <button
          type="button"
          className={styles.back}
          onClick={() => navigate('/play')}
          aria-label="Back to the map"
        >
          ←
        </button>
        <h1 className={styles.title}>
          Pip <span className={styles.count}>⭐ {stars}</span>
        </h1>
      </header>

      <div className={styles.stage}>
        <Mascot key={wearing ?? 'none'} mood="cheer" size={200} accessory={wearing} />
      </div>

      <div className={styles.grid}>
        {ACCESSORIES.map((a) => {
          const unlocked = stars >= a.stars
          return (
            <motion.button
              key={a.id}
              type="button"
              className={styles.slot}
              data-on={wearing === a.id}
              data-locked={!unlocked}
              whileTap={{ scale: 0.9 }}
              aria-label={unlocked ? a.name : `${a.name}, ${a.stars} stars`}
              aria-pressed={wearing === a.id}
              onClick={() => choose(a.id, unlocked, a.stars)}
            >
              <Mascot mood="happy" size={84} idle={false} accessory={a.id} />
              {!unlocked && (
                <span className={styles.lock} aria-hidden>
                  🔒 ⭐{a.stars}
                </span>
              )}
            </motion.button>
          )
        })}
      </div>
    </main>
  )
}
