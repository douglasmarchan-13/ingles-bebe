import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { supabaseMock } from '../test/mockSupabase.ts'

vi.mock('../lib/supabase.ts', () => ({ supabase: supabaseMock }))

const { useSession } = await import('../state/session.ts')
const { ParentGuard } = await import('./ParentGuard.tsx')

function renderZone() {
  render(
    <MemoryRouter initialEntries={['/parents']}>
      <Routes>
        <Route path="/parents" element={<ParentGuard />}>
          <Route index element={<p>parents dashboard</p>} />
        </Route>
        <Route path="/parents/login" element={<p>login screen</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('zona de padres', () => {
  beforeEach(() => {
    useSession.setState({
      status: 'ready',
      family: { id: 't1', name: 'F', role: 'owner' },
      children: [],
      parentUnlockedUntil: 0,
    })
  })

  it('sin sesión manda al login', () => {
    useSession.setState({ status: 'signedOut' })
    renderZone()
    expect(screen.getByText('login screen')).toBeInTheDocument()
  })

  it('pide el candado y lo abre con la respuesta correcta', async () => {
    renderZone()
    expect(screen.queryByText('parents dashboard')).not.toBeInTheDocument()
    const question = screen.getByText(/What is \d × \d\?/).textContent!
    const [, a, b] = question.match(/(\d) × (\d)/)!.map(Number)
    await userEvent.type(screen.getByRole('textbox'), String(a * b))
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByText('parents dashboard')).toBeInTheDocument()
  })

  it('una respuesta incorrecta no abre y cambia la pregunta', async () => {
    renderZone()
    await userEvent.type(screen.getByRole('textbox'), '1')
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.getByText('Not quite. Try this one.')).toBeInTheDocument()
    expect(screen.queryByText('parents dashboard')).not.toBeInTheDocument()
  })

  it('si ya se abrió hace poco, entra directo', () => {
    useSession.setState({ parentUnlockedUntil: Date.now() + 60_000 })
    renderZone()
    expect(screen.getByText('parents dashboard')).toBeInTheDocument()
  })
})
