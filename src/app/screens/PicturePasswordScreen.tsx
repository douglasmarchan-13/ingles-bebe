import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Mascot, type MascotMood } from '../../components/Mascot.tsx'
import { Avatar } from '../../components/Avatar.tsx'
import { PicturePad } from '../../components/PicturePad.tsx'
import { BigButton } from '../../components/BigButton.tsx'
import { say } from '../../audio/voice.ts'
import { verifyPicturePassword } from '../../data/children.ts'
import { useSession } from '../../state/session.ts'
import styles from './WhoScreen.module.css'

/** El niño toca sus 3 dibujos secretos para entrar a su perfil. */
export function PicturePasswordScreen() {
  const { childId } = useParams()
  const navigate = useNavigate()
  const child = useSession((s) => s.children.find((c) => c.id === childId))
  const selectChild = useSession((s) => s.selectChild)
  const [mood, setMood] = useState<MascotMood>('happy')
  const [attempt, setAttempt] = useState(0)
  const [checking, setChecking] = useState(false)

  if (!child) return <Navigate to="/who" replace />

  const check = async (sequence: string[]) => {
    setChecking(true)
    try {
      const ok = await verifyPicturePassword(child.id, sequence)
      if (ok) {
        setMood('cheer')
        selectChild(child.id)
        await say('Yay!')
        navigate('/play', { replace: true })
        return
      }
      setMood('thinking')
      void say('Oops! Try again!')
      setAttempt((n) => n + 1)
    } catch {
      setMood('sleepy')
      void say('Ask a grown-up to help!')
      setAttempt((n) => n + 1)
    } finally {
      setChecking(false)
    }
  }

  return (
    <main className={styles.screen}>
      <div className={attempt > 0 && mood === 'thinking' ? styles.shake : undefined} key={attempt}>
        <Avatar avatar={child.avatar} size={96} label={child.nickname} />
      </div>
      <Mascot mood={mood} size={120} idle={false} />
      <PicturePad onComplete={check} disabled={checking} resetKey={attempt} />
      <BigButton color="sky" onPress={() => navigate('/who')} label="Back">
        ⬅
      </BigButton>
    </main>
  )
}
