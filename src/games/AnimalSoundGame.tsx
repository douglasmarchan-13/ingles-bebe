import { useCallback } from 'react'
import { say } from '../audio/voice.ts'
import { ChoiceGame } from './ListenTapGame.tsx'
import { sayPhrase, sayWord, wordById } from './speech.ts'
import type { GameProps } from './types.ts'

/**
 * "Who says moo?": la voz hace el sonido del animal y el niño toca cuál es.
 * Al acertar, la voz dice el nombre ("Cow!") para unir sonido y palabra.
 */
export function AnimalSoundGame({ world, round, onFinish }: GameProps<'animal-sound'>) {
  const target = wordById(world, round.target)

  const ask = useCallback(async () => {
    await sayPhrase('Who says')
    // El sonido puede tener su MP3 en src/assets/audio/<mundo>/<animal>-sound.mp3
    await say(target.sound ?? target.text, `${world.id}/${target.id}-sound`)
  }, [world, target])

  const onCorrect = useCallback(() => sayWord(world, target), [world, target])

  return (
    <ChoiceGame
      world={world}
      target={round.target}
      options={round.options}
      ask={ask}
      onCorrect={onCorrect}
      onFinish={onFinish}
    />
  )
}
