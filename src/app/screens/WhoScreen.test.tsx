import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { supabaseMock } from '../../test/mockSupabase.ts'

vi.mock('../../lib/supabase.ts', () => ({ supabase: supabaseMock }))
vi.mock('../../audio/voice.ts', () => ({ say: vi.fn(() => Promise.resolve()) }))

const { useSession } = await import('../../state/session.ts')
const { WhoScreen } = await import('./WhoScreen.tsx')

const family = { id: 't1', name: 'Test family', role: 'owner' as const }
const mateo = {
  id: 'c1',
  tenantId: 't1',
  dailyLimitMinutes: null,
  nickname: 'Mateo',
  avatar: 'fox',
  birthYear: 2022,
  hasPicturePassword: false,
}
const sofia = { ...mateo, id: 'c2', nickname: 'Sofia', avatar: 'bunny', hasPicturePassword: true }

function renderWho() {
  render(
    <MemoryRouter initialEntries={['/who']}>
      <Routes>
        <Route path="/who" element={<WhoScreen />} />
        <Route path="/who/:childId" element={<p>password screen</p>} />
        <Route path="/play" element={<p>play screen</p>} />
        <Route path="/parents/login" element={<p>login screen</p>} />
        <Route path="/parents/setup" element={<p>setup screen</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe("Who's playing?", () => {
  beforeEach(() => {
    sessionStorage.clear()
    useSession.setState({ status: 'ready', family, children: [mateo, sofia], activeChildId: null })
  })

  it('muestra un botón por niño', () => {
    renderWho()
    expect(screen.getByRole('heading', { name: "Who's playing?" })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /mateo/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sofia/i })).toBeInTheDocument()
  })

  it('sin contraseña: entra directo a jugar como ese niño', async () => {
    renderWho()
    await userEvent.click(screen.getByRole('button', { name: /mateo/i }))
    expect(await screen.findByText('play screen')).toBeInTheDocument()
    expect(useSession.getState().activeChildId).toBe('c1')
  })

  it('con contraseña: pide los dibujos y no activa el perfil aún', async () => {
    renderWho()
    await userEvent.click(screen.getByRole('button', { name: /sofia/i }))
    expect(await screen.findByText('password screen')).toBeInTheDocument()
    expect(useSession.getState().activeChildId).toBeNull()
  })

  it('sin sesión: pide ayuda a un adulto', () => {
    useSession.setState({ status: 'signedOut', family: null, children: [] })
    renderWho()
    expect(screen.getByText('Ask a grown-up to help!')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Grown-up sign in' })).toBeInTheDocument()
  })

  it('sin familia: lleva a crearla', () => {
    useSession.setState({ status: 'needsFamily', family: null, children: [] })
    renderWho()
    expect(screen.getByText('setup screen')).toBeInTheDocument()
  })
})
