import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Mascot, type MascotMood } from '../../components/Mascot.tsx'
import { BigButton } from '../../components/BigButton.tsx'
import { say } from '../../audio/voice.ts'
import styles from './HomeScreen.module.css'

export function HomeScreen() {
  const navigate = useNavigate()
  const [mood, setMood] = useState<MascotMood>('happy')

  const greet = () => {
    setMood('cheer')
    void say('Hi! I am Pip!').then(() => setMood('happy'))
  }

  const play = async () => {
    setMood('cheer')
    await say("Let's play!")
    navigate('/who')
  }

  return (
    <main className={styles.screen}>
      <h1 className={styles.title}>Little Explorers</h1>
      <button type="button" className={styles.mascotButton} onClick={greet} aria-label="Say hi to Pip">
        <Mascot mood={mood} size={260} />
      </button>
      <BigButton color="grass" size="lg" onPress={play} label="Play">
        ▶
      </BigButton>
    </main>
  )
}
