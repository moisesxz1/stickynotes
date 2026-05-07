import { useCallback, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import type { Note, ResizeHandleDir } from '../types/note'
import { NOTE_COLORS } from '../constants'
import { noteShouldTrash } from '../utils/geometry'
import { applyResize } from '../utils/resize'

type StickyNoteProps = {
  note: Note
  trashRef: RefObject<HTMLDivElement | null>
  onTrashHoverChange?: (isOverTrash: boolean) => void
  onUpdate: (patch: Partial<Note>) => void
  onDelete: () => void
  onRaise: () => void
}

const HANDLES: ResizeHandleDir[] = ['nw', 'n', 'ne', 'w', 'e', 'sw', 's', 'se']

function cursorForHandle(dir: ResizeHandleDir): string {
  switch (dir) {
    case 'nw':
    case 'se':
      return 'nwse-resize'
    case 'ne':
    case 'sw':
      return 'nesw-resize'
    case 'n':
    case 's':
      return 'ns-resize'
    case 'e':
    case 'w':
      return 'ew-resize'
  }
}

export function StickyNote({
  note,
  trashRef,
  onTrashHoverChange,
  onUpdate,
  onDelete,
  onRaise,
}: StickyNoteProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  const onHeaderPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return
      e.preventDefault()
      e.stopPropagation()
      onRaise()
      const startX = e.clientX
      const startY = e.clientY
      const origX = note.x
      const origY = note.y
      const dragStartBounds = rootRef.current?.getBoundingClientRect()
      let lastTrashHover = false

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - startX
        const dy = ev.clientY - startY
        onUpdate({ x: origX + dx, y: origY + dy })

        if (onTrashHoverChange && dragStartBounds) {
          const trash = trashRef.current
          if (trash) {
            const noteRect = new DOMRect(
              dragStartBounds.left + dx,
              dragStartBounds.top + dy,
              note.width,
              note.height,
            )
            const over = noteShouldTrash(noteRect, trash.getBoundingClientRect())
            if (over !== lastTrashHover) {
              lastTrashHover = over
              onTrashHoverChange(over)
            }
          }
        }
      }

      const finish = (ev: PointerEvent) => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', finish)
        window.removeEventListener('pointercancel', finish)
        onTrashHoverChange?.(false)
        if (ev.type !== 'pointercancel') {
          const dx = ev.clientX - startX
          const dy = ev.clientY - startY
          onUpdate({ x: origX + dx, y: origY + dy })
        }
        const scheduleTrashCheck = () => {
          const el = rootRef.current
          const trash = trashRef.current
          if (!el || !trash) return
          if (noteShouldTrash(el.getBoundingClientRect(), trash.getBoundingClientRect())) onDelete()
        }
        requestAnimationFrame(() => {
          requestAnimationFrame(scheduleTrashCheck)
        })
      }

      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', finish)
      window.addEventListener('pointercancel', finish)
    },
    [note.height, note.width, note.x, note.y, onDelete, onRaise, onTrashHoverChange, onUpdate, trashRef],
  )

  const onResizePointerDown = useCallback(
    (dir: ResizeHandleDir) => (e: ReactPointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0) return
      e.preventDefault()
      e.stopPropagation()
      onRaise()
      const startX = e.clientX
      const startY = e.clientY
      const start = { ...note }

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - startX
        const dy = ev.clientY - startY
        onUpdate(applyResize(dir, start, dx, dy))
      }

      const onUp = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
      }

      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
    },
    [note, onRaise, onUpdate],
  )

  return (
    <div
      ref={rootRef}
      className="sticky"
      style={{
        left: note.x,
        top: note.y,
        width: note.width,
        height: note.height,
        zIndex: note.zIndex,
        backgroundColor: note.color,
      }}
      onPointerDown={onRaise}
    >
      <div
        className="sticky__header"
        onPointerDown={onHeaderPointerDown}
        role="presentation"
      >
        <div className="sticky__colors" onPointerDown={(e) => e.stopPropagation()}>
          {NOTE_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className={`sticky__swatch${note.color === c ? ' sticky__swatch--active' : ''}`}
              style={{ backgroundColor: c }}
              aria-label={`Use color ${c}`}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => {
                onRaise()
                onUpdate({ color: c })
              }}
            />
          ))}
        </div>
      </div>
      <textarea
        className="sticky__textarea"
        value={note.text}
        onChange={(e) => onUpdate({ text: e.target.value })}
        onPointerDown={(e) => e.stopPropagation()}
        onFocus={onRaise}
        placeholder="Write something…"
        spellCheck
      />
      {HANDLES.map((dir) => (
        <button
          key={dir}
          type="button"
          className={`sticky__handle sticky__handle--${dir}`}
          aria-label={`Resize ${dir}`}
          style={{ cursor: cursorForHandle(dir) }}
          onPointerDown={onResizePointerDown(dir)}
        />
      ))}
    </div>
  )
}
