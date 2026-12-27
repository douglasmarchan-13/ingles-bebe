import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { colorsWorld } from '../content/worlds/colors.ts'

/** Todo lo que dice la voz, y una marca cada vez que se abre el micrófono. */
const log = vi.hoisted(() => [] as string[])

const listenMock = vi.hoisted(() => ({
  canListen: vi.fn(async () => true),
  listenOnce: vi.fn(),
  stopListening: vi.fn(),
}))
vi.mock('../audio/listen.ts', () => listenMock)
vi.mock('../audio/voice.ts', () => ({
  say: vi.fn(async (text: string) => {
    log.push(text)
  }),
  stopSpeaking: vi.fn(),
  hasRecordedAudio: () => false,
}))

const { SayItGame } = await import('./SayItGame.tsx')

const round = { kind: 'say-it' as const, word: 'red' }
const slow = { timeout: 5000 }

/** Cada escucha deja "🎤" en el registro y devuelve el siguiente resultado de la lista. */
function heard(...results: Array<string | 'nothing' | 'denied'>) {
  listenMock.listenOnce.mockImplementation(async () => {
    log.push('🎤')
    const next = results.shift() ?? 'nothing'
    if (next === 'nothing') return { status: 'nothing' }
    if (next === 'denied') return { status: 'denied' }
    return { status: 'heard', transcripts: [next] }
  })
}

describe('Say it!', { timeout: 15_000 }, () => {
  beforeEach(() => {
    log.length = 0
    listenMock.listenOnce.mockReset()
    listenMock.canListen.mockResolvedValue(true)
  })

  it('primero dice la palabra (dos veces) y después abre el micrófono solo', async () => {
    heard('read')
    const onFinish = vi.fn()
    render(<SayItGame world={colorsWorld} round={round} onFinish={onFinish} />)
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: true, scored: true }), slow)
    expect(log.slice(0, 5)).toEqual(['Listen!', 'Red', 'Red', 'Your turn!', '🎤'])
    expect(screen.queryByRole('button', { name: 'I said it!' })).not.toBeInTheDocument()
  })

  it('si dice otra cosa, vuelve a decirle la palabra y escucha de nuevo; no avanza hasta decirla', async () => {
    heard('banana', 'dog', 'red')
    const onFinish = vi.fn()
    render(<SayItGame world={colorsWorld} round={round} onFinish={onFinish} />)
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: false, scored: true }), slow)
    expect(onFinish).toHaveBeenCalledTimes(1)
    expect(listenMock.listenOnce).toHaveBeenCalledTimes(3)
    // Antes de cada nuevo intento vuelve a oír la palabra.
    const mics = log.flatMap((t, i) => (t === '🎤' ? [i] : []))
    for (const i of mics.slice(1))
      expect(log.slice(i - 4, i)).toEqual(['Almost! Listen again.', 'Red', 'Red', 'Your turn!'])
  })

  it('🔊 repite la palabra y vuelve a escuchar', async () => {
    heard('nothing', 'red')
    const onFinish = vi.fn()
    render(<SayItGame world={colorsWorld} round={round} onFinish={onFinish} />)
    await waitFor(() => expect(log).toContain("I can't hear you. Tap the microphone and say it loud!"), slow)
    expect(onFinish).not.toHaveBeenCalled()
    log.length = 0
    await userEvent.click(screen.getByRole('button', { name: 'Listen again' }))
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: false, scored: true }), slow)
    expect(log.slice(0, 5)).toEqual(['Listen!', 'Red', 'Red', 'Your turn!', '🎤'])
  })

  it('si no oye nada espera a que toque el micrófono', async () => {
    heard('nothing', 'red')
    const onFinish = vi.fn()
    render(<SayItGame world={colorsWorld} round={round} onFinish={onFinish} />)
    const mic = screen.getByRole('button', { name: 'Tap and say the word' })
    await waitFor(() => expect(mic).toBeEnabled(), slow)
    expect(onFinish).not.toHaveBeenCalled()
    await userEvent.click(mic)
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: false, scored: true }), slow)
  })

  it('sin permiso de micrófono no deja avanzar', async () => {
    heard('denied')
    const onFinish = vi.fn()
    render(<SayItGame world={colorsWorld} round={round} onFinish={onFinish} />)
    expect(await screen.findByText('The microphone is off', {}, slow)).toBeInTheDocument()
    expect(onFinish).not.toHaveBeenCalled()
  })

  it('si el teléfono no reconoce voz, salta la ronda sin estrellas', async () => {
    listenMock.canListen.mockResolvedValue(false)
    const onFinish = vi.fn()
    render(<SayItGame world={colorsWorld} round={round} onFinish={onFinish} />)
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: false, scored: false }), slow)
  })
})
