import { Navigate, useNavigate } from 'react-router'
import { Mascot } from '../../components/Mascot.tsx'
import { Avatar } from '../../components/Avatar.tsx'
import { BigButton } from '../../components/BigButton.tsx'
import { useActiveChild, useSession } from '../../state/session.ts'
import styles from './WhoScreen.module.css'

/**
 * Entrada al juego del niño activo. En la Fase 2 aquí estará el mapa de
 * aventura con sus mundos, estrellas y stickers.
 */
export function PlayScreen() {
  const navigate = useNavigate()
  const child = useActiveChild()
  const status = useSession((s) => s.status)
  const clearActiveChild = useSession((s) => s.clearActiveChild)

  if (status === 'loading') return null
  if (!child) return <Navigate to="/who" replace />

  const switchPlayer = () => {
    clearActiveChild()
    navigate('/who')
  }

  return (
    <main className={styles.screen}>
      <Avatar avatar={child.avatar} size={120} label={child.nickname} />
      <h1 className={styles.prompt}>Hi, {child.nickname}!</h1>
      <Mascot mood="cheer" size={200} />
      <p>The adventure map is coming soon!</p>
      <BigButton color="sky" onPress={switchPlayer} label="Switch player">
        👥
      </BigButton>
    </main>
  )
}
