import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { HomeScreen } from './HomeScreen.tsx'

vi.mock('../../audio/voice.ts', () => ({ say: vi.fn(() => Promise.resolve()) }))

describe('HomeScreen', () => {
  it('muestra a Pip y un botón Play grande', () => {
    render(
      <MemoryRouter>
        <HomeScreen />
      </MemoryRouter>,
    )
    expect(screen.getByRole('img', { name: /pip the fox/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument()
  })

  it('Play dice "Let\'s play!" y lleva a "Who\'s playing?"', async () => {
    const { say } = await import('../../audio/voice.ts')
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/who" element={<p>who screen</p>} />
        </Routes>
      </MemoryRouter>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Play' }))
    expect(say).toHaveBeenCalledWith("Let's play!")
    expect(await screen.findByText('who screen')).toBeInTheDocument()
  })
})
