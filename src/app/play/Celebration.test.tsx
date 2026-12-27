import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { helloWorld } from '../../content/worlds/hello.ts'
import type { Stars } from '../../engine/scoring.ts'
import { Celebration } from './Celebration.tsx'

function show(stars: Stars, passed: boolean) {
  const onRetry = vi.fn()
  render(
    <MemoryRouter>
      <Celebration
        world={helloWorld}
        lesson={helloWorld.lessons[0]}
        stars={stars}
        passed={passed}
        sticker={null}
        accessories={[]}
        accessory={null}
        onRetry={onRetry}
      />
    </MemoryRouter>,
  )
  return onRetry
}

describe('fin de la lección', () => {
  it('sin aprobar solo ofrece repetir, no la siguiente', async () => {
    const onRetry = show(3, false)
    expect(screen.getByLabelText('3 of 5 stars')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next lesson' })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('aprobada ofrece la siguiente', () => {
    show(4, true)
    expect(screen.getByRole('button', { name: 'Next lesson' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
  })
})
