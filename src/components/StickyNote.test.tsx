import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import type { Note } from '../types/note'
import { NOTE_COLORS } from '../constants'
import { makeNote } from '../test/fixtures'
import { StickyNote } from './StickyNote'

function StickyWithState({ initial }: { initial: Note }) {
  const [note, setNote] = useState(initial)
  const trashRef = createRef<HTMLDivElement>()
  return (
    <StickyNote
      note={note}
      trashRef={trashRef}
      onUpdate={(patch) => setNote((n) => ({ ...n, ...patch }))}
      onDelete={vi.fn()}
      onRaise={vi.fn()}
    />
  )
}

describe('StickyNote', () => {
  it('edits text and notifies parent (text bonus)', async () => {
    const user = userEvent.setup()
    render(<StickyWithState initial={makeNote({ text: '' })} />)
    await user.type(screen.getByRole('textbox'), 'Reminder text')
    expect(screen.getByRole('textbox')).toHaveValue('Reminder text')
  })

  it('raises z-order on focus (layering bonus)', async () => {
    const user = userEvent.setup()
    const onRaise = vi.fn()
    const note = makeNote()
    const trashRef = createRef<HTMLDivElement>()
    render(
      <StickyNote
        note={note}
        trashRef={trashRef}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onRaise={onRaise}
      />,
    )
    await user.click(screen.getByRole('textbox'))
    expect(onRaise).toHaveBeenCalled()
  })

  it('changes color from swatches (customization bonus)', async () => {
    const user = userEvent.setup()
    const onUpdate = vi.fn()
    const onRaise = vi.fn()
    const note = makeNote({ color: NOTE_COLORS[0] })
    const trashRef = createRef<HTMLDivElement>()
    render(
      <StickyNote
        note={note}
        trashRef={trashRef}
        onUpdate={onUpdate}
        onDelete={vi.fn()}
        onRaise={onRaise}
      />,
    )
    await user.click(screen.getByRole('button', { name: `Use color ${NOTE_COLORS[1]}` }))
    expect(onRaise).toHaveBeenCalled()
    expect(onUpdate).toHaveBeenCalledWith({ color: NOTE_COLORS[1] })
  })
})
