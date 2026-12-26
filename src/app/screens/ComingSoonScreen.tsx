import { useNavigate } from 'react-router'
import { Mascot } from '../../components/Mascot.tsx'
import { BigButton } from '../../components/BigButton.tsx'
import styles from './HomeScreen.module.css'

/** Pantalla temporal para rutas que se construyen en fases siguientes. */
export function ComingSoonScreen() {
  const navigate = useNavigate()
  return (
    <main className={styles.screen}>
      <Mascot mood="sleepy" size={220} />
      <p>Coming soon!</p>
      <BigButton color="sky" onPress={() => navigate('/')} label="Back home">
        🏠
      </BigButton>
    </main>
  )
}
