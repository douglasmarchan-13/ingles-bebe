import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { colorsWorld } from '../content/worlds/colors.ts'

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
