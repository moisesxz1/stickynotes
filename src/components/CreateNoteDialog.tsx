import { useEffect, useId, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { DEFAULT_NOTE, MIN_NOTE_HEIGHT, MIN_NOTE_WIDTH } from '../constants'

export type CreateNotePayload = {
  x: number
  y: number
  width: number
  height: number
}

type CreateNoteDialogProps = {
  open: boolean
  canvasRef: RefObject<HTMLElement | null>
  onClose: () => void
  onCreate: (payload: CreateNotePayload) => void
}

export function CreateNoteDialog({ open, canvasRef, onClose, onCreate }: CreateNoteDialogProps) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const [x, setX] = useState('0')
  const [y, setY] = useState('0')
  const [width, setWidth] = useState(String(DEFAULT_NOTE.width))
  const [height, setHeight] = useState(String(DEFAULT_NOTE.height))
  const [error, setError] = useState<string | null>(null)

  useLayoutEffect(() => {
    if (!open) return
    const el = canvasRef.current
    if (!el) return
    const cw = el.clientWidth
    const ch = el.clientHeight
    const w = DEFAULT_NOTE.width
    const h = DEFAULT_NOTE.height
    setX(String(Math.max(0, Math.round((cw - w) / 2))))
    setY(String(Math.max(0, Math.round((ch - h) / 2))))
    setWidth(String(w))
    setHeight(String(h))
    setError(null)
  }, [open, canvasRef])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    if (!open) return
    panelRef.current?.querySelector<HTMLInputElement>('input')?.focus()
  }, [open])

  if (!open) return null

  const submit = () => {
    const nx = Number.parseFloat(x)
    const ny = Number.parseFloat(y)
    const nw = Number.parseFloat(width)
    const nh = Number.parseFloat(height)
    if (![nx, ny, nw, nh].every((n) => Number.isFinite(n))) {
      setError('Use numbers for position and size.')
      return
    }
    if (nw < MIN_NOTE_WIDTH || nh < MIN_NOTE_HEIGHT) {
      setError(`Width must be ≥ ${MIN_NOTE_WIDTH} and height ≥ ${MIN_NOTE_HEIGHT}.`)
      return
    }
    setError(null)
    onCreate({
      x: Math.max(0, Math.round(nx)),
      y: Math.max(0, Math.round(ny)),
      width: Math.round(nw),
      height: Math.round(nh),
    })
    onClose()
  }

  return (
    <div
      className="dialog-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={panelRef}
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2 id={titleId} className="dialog__title">
          New note
        </h2>
        <p className="dialog__hint">Position and size are relative to the grid area below the header (origin at top-left).</p>
        <div className="dialog__grid">
          <label className="dialog__field">
            <span className="dialog__label">X (left)</span>
            <input
              className="dialog__input"
              type="number"
              inputMode="numeric"
              value={x}
              onChange={(e) => setX(e.target.value)}
            />
          </label>
          <label className="dialog__field">
            <span className="dialog__label">Y (top)</span>
            <input
              className="dialog__input"
              type="number"
              inputMode="numeric"
              value={y}
              onChange={(e) => setY(e.target.value)}
            />
          </label>
          <label className="dialog__field">
            <span className="dialog__label">Width</span>
            <input
              className="dialog__input"
              type="number"
              inputMode="numeric"
              min={MIN_NOTE_WIDTH}
              value={width}
              onChange={(e) => setWidth(e.target.value)}
            />
          </label>
          <label className="dialog__field">
            <span className="dialog__label">Height</span>
            <input
              className="dialog__input"
              type="number"
              inputMode="numeric"
              min={MIN_NOTE_HEIGHT}
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />
          </label>
        </div>
        {error ? (
          <p className="dialog__error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="dialog__actions">
          <button type="button" className="dialog__btn dialog__btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="dialog__btn dialog__btn--primary" onClick={submit}>
            Create
          </button>
        </div>
      </div>
    </div>
  )
}
