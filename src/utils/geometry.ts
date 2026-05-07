const TRASH_OVERLAP_RATIO = 0.22

function noteCenterInTrash(noteRect: DOMRectReadOnly, trashRect: DOMRectReadOnly): boolean {
  if (noteRect.width <= 0 || noteRect.height <= 0) return false
  const cx = noteRect.left + noteRect.width / 2
  const cy = noteRect.top + noteRect.height / 2
  return cx >= trashRect.left && cx <= trashRect.right && cy >= trashRect.top && cy <= trashRect.bottom
}

export function rectsOverlapRatio(a: DOMRectReadOnly, b: DOMRectReadOnly): number {
  const ix = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
  const iy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
  const inter = ix * iy
  const areaA = a.width * a.height
  if (areaA <= 0) return 0
  return inter / areaA
}


export function noteShouldTrash(noteRect: DOMRectReadOnly, trashRect: DOMRectReadOnly): boolean {
  if (noteCenterInTrash(noteRect, trashRect)) return true
  return rectsOverlapRatio(noteRect, trashRect) >= TRASH_OVERLAP_RATIO
}
