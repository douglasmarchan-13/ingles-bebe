import { useParams } from 'react-router'
import { worlds } from '../../content/index.ts'
import type { Round } from '../../engine/rounds.ts'
import { RoundPlayer, type PlayRound } from '../play/RoundPlayer.tsx'

/** Rondas de muestra para revisar cada minijuego sin jugar una lección (solo desarrollo). */
const SAMPLES: Record<string, { world: string; round: Round }> = {
  'simon-body': {
    world: 'body',
    round: {
      kind: 'simon-says',
      target: 'nose',
      options: ['head', 'eyes', 'nose', 'mouth', 'ears', 'hands', 'feet', 'tummy'],
    },
  },
  'simon-actions': { world: 'actions', round: { kind: 'simon-says', target: 'jump', options: ['jump'] } },
  paint: {
    world: 'colors',
    round: { kind: 'paint', target: 'red', palette: ['blue', 'red', 'yellow', 'green'], picture: 'fish' },
  },
  song: { world: 'family', round: { kind: 'song', song: 'my-family' } },
  sentence: {
    world: 'sentences',
    round: { kind: 'build-sentence', target: 'i-see-a-dog', tiles: ['dog', 'I', 'a', 'see'] },
  },
  'intro-sentence': { world: 'sentences', round: { kind: 'intro', word: 'i-have-two-hands' } },
  'listen-pronouns': {
    world: 'pronouns',
    round: { kind: 'listen-tap', target: 'she', options: ['he', 'she', 'we', 'they'] },
  },
}

export function DesignGameScreen() {
  const { kind = '' } = useParams()
  const sample = SAMPLES[kind]
  const world = worlds.find((w) => w.id === sample?.world)
  if (!sample || !world) return <p>Unknown sample. Try: {Object.keys(SAMPLES).join(', ')}</p>
  const rounds: PlayRound[] = [{ world, round: sample.round }]
  return (
    <RoundPlayer key={kind} rounds={rounds} color={world.color} onComplete={async () => {}} done={null} />
  )
}
