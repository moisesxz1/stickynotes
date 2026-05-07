import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { MIN_NOTE_HEIGHT, MIN_NOTE_WIDTH } from '../constants'
import { CreateNoteDialog } from './CreateNoteDialog'

function Harness({
  open,
  onClose,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  onCreate: (p: { x: number; y: number; width: number; height: number }) => void
}) {
  const canvasRef = useRef<HTMLDivElement>(null)
  return (
    <>
      <div ref={canvasRef} data-testid="canvas" style={{ width: 800, height: 600 }} />
      <CreateNoteDialog open={open} canvasRef={canvasRef} onClose={onClose} onCreate={onCreate} />
    </>
  )
}

describe('CreateNoteDialog', () => {
  it('submits specified position and size', async () => {
    const user = userEvent.setup()
    const onCreate = vi.fn()
    const onClose = vi.fn()
    render(<Harness open onClose={onClose} onCreate={onCreate} />)

    await user.clear(screen.getByRole('spinbutton', { name: /X \(left\)/i }))
    await user.type(screen.getByRole('spinbutton', { name: /X \(left\)/i }), '42')
    await user.clear(screen.getByRole('spinbutton', { name: /Y \(top\)/i }))
    await user.type(screen.getByRole('spinbutton', { name: /Y \(top\)/i }), '77')
    await user.clear(screen.getByRole('spinbutton', { name: /^Width$/i }))
    await user.type(screen.getByRole('spinbutton', { name: /^Width$/i }), '300')
    await user.clear(screen.getByRole('spinbutton', { name: /^Height$/i }))
    await user.type(screen.getByRole('spinbutton', { name: /^Height$/i }), '220')

    await user.click(screen.getByRole('button', { name: 'Create' }))

    expect(onCreate).toHaveBeenCalledWith({ x: 42, y: 77, width: 300, height: 220 })
    expect(onClose).toHaveBeenCalled()
  })

  it('shows validation when size is below minimum', async () => {
    const user = userEvent.setup()
    render(<Harness open onClose={vi.fn()} onCreate={vi.fn()} />)

    await user.clear(screen.getByRole('spinbutton', { name: /^Width$/i }))
    await user.type(screen.getByRole('spinbutton', { name: /^Width$/i }), String(MIN_NOTE_WIDTH - 1))
    await user.click(screen.getByRole('button', { name: 'Create' }))

    expect(screen.getByRole('alert')).toHaveTextContent(String(MIN_NOTE_WIDTH))
    expect(screen.getByRole('alert')).toHaveTextContent(String(MIN_NOTE_HEIGHT))
  })

  it('closes on Escape', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<Harness open onClose={onClose} onCreate={vi.fn()} />)
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })
})
