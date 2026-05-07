import { forwardRef } from 'react'

type TrashZoneProps = {
  isActive?: boolean
}

export const TrashZone = forwardRef<HTMLDivElement, TrashZoneProps>(function TrashZone(
  { isActive = false },
  ref,
) {
  return (
    <div
      ref={ref}
      className={`trash-zone${isActive ? ' trash-zone--active' : ''}`}
      data-active={isActive ? 'true' : 'false'}
      aria-label="Drop notes here to delete"
    >
      <span className="trash-zone__icon" aria-hidden>
        🗑
      </span>
      <span className="trash-zone__label">{isActive ? 'Release to delete' : 'Trash'}</span>
    </div>
  )
})
