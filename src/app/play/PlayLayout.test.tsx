import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { supabaseMock } from '../../test/mockSupabase.ts'

vi.mock('../../lib/supabase.ts', () => ({ supabase: supabaseMock }))
vi.mock('../../audio/voice.ts', () => ({
  say: vi.fn(() => Promise.resolve()),
  stopSpeaking: vi.fn(),
  hasRecordedAudio: () => false,
}))
vi.mock('../../progress/sync.ts', () => ({
  flushOutbox: vi.fn(() => Promise.resolve()),
  pullChildProgress: vi.fn(() => Promise.resolve()),
}))

const { useSession } = await import('../../state/session.ts')
const { localdb } = await import('../../lib/localdb.ts')
const { localDay } = await import('../../progress/playTime.ts')
const { PlayLayout } = await import('./PlayLayout.tsx')

const family = { id: 't1', name: 'Test family', role: 'owner' as const }
const mateo = {
  id: 'c1',
  tenantId: 't1',
  nickname: 'Mateo',
  avatar: 'fox',
  birthYear: 2022,
  dailyLimitMinutes: 10,
  hasPicturePassword: false,
}

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/play" element={<PlayLayout />}>
          <Route index element={<p>map screen</p>} />
          <Route path="lesson/:lessonId" element={<p>lesson screen</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('límite de tiempo diario', () => {
  beforeEach(async () => {
    await localdb.playTime.clear()
    useSession.setState({ status: 'ready', family, children: [mateo], activeChildId: 'c1' })
  })

  it('con tiempo disponible se juega normal', async () => {
    renderAt('/play')
    expect(await screen.findByText('map screen')).toBeInTheDocument()
  })

  it('se acabó el tiempo: Pip se va a dormir', async () => {
    await localdb.playTime.put({ childId: 'c1', day: localDay(), seconds: 600, bonusSeconds: 0 })
    renderAt('/play')
    expect(await screen.findByRole('heading', { name: /Time to rest, Mateo/ })).toBeInTheDocument()
  })

  it('una lección empezada se deja terminar', async () => {
    await localdb.playTime.put({ childId: 'c1', day: localDay(), seconds: 600, bonusSeconds: 0 })
    renderAt('/play/lesson/hello-1')
    expect(await screen.findByText('lesson screen')).toBeInTheDocument()
  })

  it('un adulto puede dar minutos extra', async () => {
    await localdb.playTime.put({ childId: 'c1', day: localDay(), seconds: 600, bonusSeconds: 0 })
    renderAt('/play')
    await userEvent.click(await screen.findByRole('button', { name: /more minutes/ }))
    const question = screen
      .getByLabelText(/What is/)
      .closest('form')!
      .querySelector('label')!.textContent!
    const [a, b] = question.match(/\d+/g)!.map(Number)
    await userEvent.type(screen.getByLabelText(/What is/), String(a * b))
    await userEvent.click(screen.getByRole('button', { name: 'OK' }))
    await waitFor(() => expect(screen.getByText('map screen')).toBeInTheDocument())
  })
})
