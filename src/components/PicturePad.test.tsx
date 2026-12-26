import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PicturePad } from './PicturePad.tsx'

describe('PicturePad', () => {
  it('entrega la secuencia al tocar 3 dibujos', async () => {
    const onComplete = vi.fn()
    render(<PicturePad onComplete={onComplete} />)
    await userEvent.click(screen.getByRole('button', { name: 'dog' }))
    await userEvent.click(screen.getByRole('button', { name: 'star' }))
    expect(onComplete).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'moon' }))
    expect(onComplete).toHaveBeenCalledWith(['dog', 'star', 'moon'])
  })

  it('se limpia al cambiar resetKey', async () => {
    const onComplete = vi.fn()
    const { rerender } = render(<PicturePad onComplete={onComplete} resetKey={0} />)
    await userEvent.click(screen.getByRole('button', { name: 'dog' }))
    expect(screen.getByLabelText('1 of 3')).toBeInTheDocument()
    rerender(<PicturePad onComplete={onComplete} resetKey={1} />)
    expect(screen.getByLabelText('0 of 3')).toBeInTheDocument()
  })
})
