import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { colorsWorld } from '../content/worlds/colors.ts'
import { animalsWorld } from '../content/worlds/animals.ts'
import { numbersWorld } from '../content/worlds/numbers.ts'
import { bodyWorld } from '../content/worlds/body.ts'
import { actionsWorld } from '../content/worlds/actions.ts'
import { sentencesWorld } from '../content/worlds/sentences.ts'
import { familyWorld } from '../content/worlds/family.ts'

const listenMock = vi.hoisted(() => ({
  canListen: vi.fn(async () => true),
  listenOnce: vi.fn(),
  stopListening: vi.fn(),
}))
vi.mock('../audio/listen.ts', () => listenMock)

const { ListenTapGame } = await import('./ListenTapGame.tsx')
const { PopBalloonsGame } = await import('./PopBalloonsGame.tsx')
const { MemoryGame } = await import('./MemoryGame.tsx')
const { SayItGame } = await import('./SayItGame.tsx')
const { IntroGame } = await import('./IntroGame.tsx')
const { AnimalSoundGame } = await import('./AnimalSoundGame.tsx')
const { DragDropGame } = await import('./DragDropGame.tsx')
const { CountGame } = await import('./CountGame.tsx')
const { SimonSaysGame } = await import('./SimonSaysGame.tsx')
const { PaintGame } = await import('./PaintGame.tsx')
const { BuildSentenceGame } = await import('./BuildSentenceGame.tsx')
const { SongGame } = await import('./SongGame.tsx')

describe('Listen & Tap', () => {
  it('a la primera: firstTry', async () => {
    const onFinish = vi.fn()
    render(
      <ListenTapGame
        world={colorsWorld}
        round={{ kind: 'listen-tap', target: 'red', options: ['blue', 'red'] }}
        onFinish={onFinish}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Red' }))
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: true, scored: true }))
  })

  it('tras errores sigue intentando y da una pista', async () => {
    const onFinish = vi.fn()
    render(
      <ListenTapGame
        world={colorsWorld}
        round={{ kind: 'listen-tap', target: 'red', options: ['blue', 'red'] }}
        onFinish={onFinish}
      />,
    )
    const blue = screen.getByRole('button', { name: 'Blue' })
    await userEvent.click(blue)
    await userEvent.click(blue)
    expect(onFinish).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Red' })).toHaveAttribute('data-hint', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Red' }))
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: false, scored: true }))
  })
})

describe('Pop the balloons', () => {
  it('termina al reventar los 3 globos correctos', async () => {
    const onFinish = vi.fn()
    render(
      <PopBalloonsGame
        world={colorsWorld}
        round={{ kind: 'pop-balloons', target: 'red', balloons: ['red', 'blue', 'red', 'yellow', 'red'] }}
        onFinish={onFinish}
      />,
    )
    // Los 3 globos rojos son elementos distintos; se revientan uno por uno.
    for (const balloon of screen.getAllByRole('button', { name: 'Red' })) await userEvent.click(balloon)
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: true, scored: true }))
  })
})

describe('Memory', () => {
  it('termina al encontrar todas las parejas', async () => {
    const onFinish = vi.fn()
    render(
      <MemoryGame
        world={colorsWorld}
        round={{ kind: 'memory', cards: ['red', 'blue', 'red', 'blue'] }}
        onFinish={onFinish}
      />,
    )
    const cards = () => screen.getAllByRole('button')
    await userEvent.click(cards()[0])
    await userEvent.click(cards()[2])
    await waitFor(() => expect(cards()[0]).toHaveAttribute('data-matched', 'true'))
    await userEvent.click(cards()[1])
    await userEvent.click(cards()[3])
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: true, scored: true }), {
      timeout: 3000,
    })
  })
})

describe('Say it!', () => {
  const round = { kind: 'say-it' as const, word: 'red' }

  it('acepta lo que dijo el niño si coincide', async () => {
    listenMock.listenOnce.mockResolvedValueOnce({ status: 'heard', transcripts: ['read'] })
    const onFinish = vi.fn()
    render(<SayItGame world={colorsWorld} round={round} onFinish={onFinish} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Tap and say the word' }))
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: true, scored: true }))
  })

  it('premia el esfuerzo tras varios intentos', async () => {
    listenMock.listenOnce.mockResolvedValue({ status: 'heard', transcripts: ['banana'] })
    const onFinish = vi.fn()
    render(<SayItGame world={colorsWorld} round={round} onFinish={onFinish} />)
    for (let i = 0; i < 3; i++) {
      await userEvent.click(await screen.findByRole('button', { name: 'Tap and say the word' }))
    }
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: false, scored: true }))
  })

  it('sin micrófono muestra "I said it!" y no cuenta para las estrellas', async () => {
    listenMock.canListen.mockResolvedValueOnce(false)
    const onFinish = vi.fn()
    render(<SayItGame world={colorsWorld} round={round} onFinish={onFinish} />)
    await userEvent.click(await screen.findByRole('button', { name: 'I said it!' }))
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: true, scored: false }))
  })
})

describe('Intro', () => {
  it('presenta la palabra y avanza con ▶', async () => {
    const onFinish = vi.fn()
    render(<IntroGame world={colorsWorld} round={{ kind: 'intro', word: 'blue' }} onFinish={onFinish} />)
    expect(screen.getByText('Blue')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(onFinish).toHaveBeenCalledWith({ firstTry: true, scored: false })
  })
})

describe('juegos de la Fase 3', () => {
  it('Who says…?: tocar el animal correcto termina', async () => {
    const onFinish = vi.fn()
    render(
      <AnimalSoundGame
        world={animalsWorld}
        round={{ kind: 'animal-sound', target: 'cow', options: ['dog', 'cow'] }}
        onFinish={onFinish}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Dog' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cow' }))
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: false, scored: true }), {
      timeout: 4000,
    })
  })

  it('arrastrar: tocar el dibujo correcto lo lleva a la canasta', async () => {
    const onFinish = vi.fn()
    render(
      <DragDropGame
        world={animalsWorld}
        round={{ kind: 'drag-drop', target: 'pig', items: ['dog', 'pig', 'cat'] }}
        onFinish={onFinish}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Pig' }))
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: true, scored: true }), {
      timeout: 4000,
    })
    expect(screen.queryByRole('button', { name: 'Pig' })).toBeNull()
  })

  it('contar: termina al poner tantas manzanas como el número', async () => {
    const onFinish = vi.fn()
    render(<CountGame world={numbersWorld} round={{ kind: 'count', target: 'three' }} onFinish={onFinish} />)
    const apples = screen.getAllByRole('button', { name: 'Apple' })
    expect(apples).toHaveLength(5)
    await userEvent.click(apples[0])
    await userEvent.click(apples[0]) // la misma manzana no cuenta dos veces
    await userEvent.click(apples[1])
    expect(onFinish).not.toHaveBeenCalled()
    await userEvent.click(apples[2])
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: true, scored: true }), {
      timeout: 4000,
    })
    expect(screen.getAllByRole('button', { name: 'Apple' })).toHaveLength(2)
  })
})

describe('juegos de la Fase 4', () => {
  const done = (fn: ReturnType<typeof vi.fn>, result: object) =>
    waitFor(() => expect(fn).toHaveBeenCalledWith(result), { timeout: 6000 })

  it('Simon Says (cuerpo): tocar la parte pedida en el dibujo', async () => {
    const onFinish = vi.fn()
    render(
      <SimonSaysGame
        world={bodyWorld}
        round={{ kind: 'simon-says', target: 'nose', options: ['head', 'eyes', 'nose'] }}
        onFinish={onFinish}
      />,
    )
    expect(screen.queryByRole('button', { name: 'Feet' })).toBeNull() // aún no se enseñó
    await userEvent.click(screen.getByRole('button', { name: 'Eyes' }))
    await userEvent.click(screen.getByRole('button', { name: 'Nose' }))
    await done(onFinish, { firstTry: false, scored: true })
  })

  it('Simon Says (acciones): después de moverse aparece "I did it!", sin puntaje', async () => {
    const onFinish = vi.fn()
    render(
      <SimonSaysGame
        world={actionsWorld}
        round={{ kind: 'simon-says', target: 'jump', options: ['jump'] }}
        onFinish={onFinish}
      />,
    )
    expect(screen.queryByRole('button', { name: 'I did it!' })).toBeNull()
    await userEvent.click(await screen.findByRole('button', { name: 'I did it!' }, { timeout: 6000 }))
    await done(onFinish, { firstTry: true, scored: false })
  }, 10_000)

  it('Pintar: el color equivocado no termina; el correcto sí', async () => {
    const onFinish = vi.fn()
    render(
      <PaintGame
        world={colorsWorld}
        round={{ kind: 'paint', target: 'red', palette: ['blue', 'red', 'yellow'], picture: 'fish' }}
        onFinish={onFinish}
      />,
    )
    expect(screen.getByRole('img', { name: 'A fish' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Blue' }))
    expect(onFinish).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Red' }))
    await done(onFinish, { firstTry: false, scored: true })
  })

  it('Armar oración: hay que tocar las palabras en orden', async () => {
    const onFinish = vi.fn()
    render(
      <BuildSentenceGame
        world={sentencesWorld}
        round={{ kind: 'build-sentence', target: 'hello-mom', tiles: ['mom', 'Hello'] }}
        onFinish={onFinish}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'mom' }))
    expect(screen.getByRole('button', { name: 'mom' })).toBeInTheDocument() // se equivocó: sigue ahí
    await userEvent.click(screen.getByRole('button', { name: 'Hello' }))
    await userEvent.click(screen.getByRole('button', { name: 'mom' }))
    await done(onFinish, { firstTry: false, scored: true })
  })

  it('Canción: al terminar se puede seguir', async () => {
    const onFinish = vi.fn()
    render(<SongGame world={familyWorld} round={{ kind: 'song', song: 'my-family' }} onFinish={onFinish} />)
    expect(screen.getByRole('heading', { name: /My family/ })).toBeInTheDocument()
    await userEvent.click(await screen.findByRole('button', { name: 'Next' }, { timeout: 6000 }))
    expect(onFinish).toHaveBeenCalledWith({ firstTry: true, scored: false })
  }, 10_000)
})
