import { useRef, useState } from 'react'
import { useStickyNotes } from '../hooks/useStickyNotes'
import { CreateNoteDialog } from './CreateNoteDialog'
import { StickyNote } from './StickyNote'
import { Toolbar } from './Toolbar'
import { TrashZone } from './TrashZone'

export function Board() {
  const { notes, createNote, updateNote, deleteNote, bringToFront, syncStatus } = useStickyNotes()
  const trashRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLElement>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [trashHover, setTrashHover] = useState(false)

  return (
    <div className="board">
      <Toolbar onNewNote={() => setCreateOpen(true)} syncStatus={syncStatus} />
      <main ref={canvasRef} className="board__canvas" aria-label="Notes canvas">
        {notes.map((n) => (
          <StickyNote
            key={n.id}
            note={n}
            trashRef={trashRef}
            onTrashHoverChange={setTrashHover}
            onUpdate={(patch) => updateNote(n.id, patch)}
            onDelete={() => deleteNote(n.id)}
            onRaise={() => bringToFront(n.id)}
          />
        ))}
      </main>
      <TrashZone ref={trashRef} isActive={trashHover} />
      <CreateNoteDialog
        open={createOpen}
        canvasRef={canvasRef}
        onClose={() => setCreateOpen(false)}
        onCreate={createNote}
      />
    </div>
  )
}
