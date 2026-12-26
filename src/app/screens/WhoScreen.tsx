import { useEffect, useRef } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { Mascot } from '../../components/Mascot.tsx'
import { Avatar } from '../../components/Avatar.tsx'
import { BigButton } from '../../components/BigButton.tsx'
import { say } from '../../audio/voice.ts'
import { useSession } from '../../state/session.ts'
import type { Child } from '../../data/children.ts'
import styles from './WhoScreen.module.css'

/** "Who's playing?": cada niño toca su avatar para entrar a su progreso. */
export function WhoScreen() {
  const navigate = useNavigate()
  const status = useSession((s) => s.status)
  const children = useSession((s) => s.children)
  const selectChild = useSession((s) => s.selectChild)
  const greeted = useRef(false)

  const hasKids = status === 'ready' && children.length > 0
  useEffect(() => {
    if (status === 'loading' || greeted.current) return
    greeted.current = true
    void say(hasKids ? "Who's playing?" : 'Ask a grown-up to help!')
  }, [status, hasKids])

  if (status === 'needsFamily') return <Navigate to="/parents/setup" replace />

  const choose = (child: Child) => {
    void say(`Hi, ${child.nickname}!`)
    if (child.hasPicturePassword) {
      navigate(`/who/${child.id}`)
    } else {
      selectChild(child.id)
      navigate('/play')
    }
  }

  return (
    <main className={styles.screen}>
      <button type="button" className={styles.grownups} onClick={() => navigate('/parents')}>
        🔒 Grown-ups
      </button>

      {status === 'loading' && <Mascot mood="thinking" size={200} />}

      {status === 'signedOut' && (
        <>
          <Mascot mood="happy" size={200} />
          <p className={styles.prompt}>Ask a grown-up to help!</p>
          <BigButton color="grape" onPress={() => navigate('/parents/login')} label="Grown-up sign in">
            🔑
          </BigButton>
        </>
      )}

      {status === 'ready' && children.length === 0 && (
        <>
          <Mascot mood="happy" size={200} />
          <p className={styles.prompt}>Ask a grown-up to add you!</p>
          <BigButton color="grape" onPress={() => navigate('/parents/children/new')} label="Add a player">
            ➕
          </BigButton>
        </>
      )}

      {hasKids && (
        <>
          <h1 className={styles.prompt}>Who&apos;s playing?</h1>
          <ul className={styles.kids}>
            {children.map((child, i) => (
              <motion.li
                key={child.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
              >
                <motion.button
                  type="button"
                  className={styles.kid}
                  onClick={() => choose(child)}
                  whileTap={{ scale: 0.9 }}
                >
                  <Avatar avatar={child.avatar} size={112} />
                  <span className={styles.name}>{child.nickname}</span>
                </motion.button>
              </motion.li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}
