import type { Note, ResizeHandleDir } from '../types/note'
import { MIN_NOTE_HEIGHT, MIN_NOTE_WIDTH } from '../constants'

export function applyResize(
  dir: ResizeHandleDir,
  start: Note,
  dx: number,
  dy: number,
): Pick<Note, 'x' | 'y' | 'width' | 'height'> {
  let { x, y, width, height } = start

  switch (dir) {
    case 'e':
      width = Math.max(MIN_NOTE_WIDTH, start.width + dx)
      break
    case 's':
      height = Math.max(MIN_NOTE_HEIGHT, start.height + dy)
      break
    case 'se':
      width = Math.max(MIN_NOTE_WIDTH, start.width + dx)
      height = Math.max(MIN_NOTE_HEIGHT, start.height + dy)
      break
    case 'w': {
      const nw = Math.max(MIN_NOTE_WIDTH, start.width - dx)
      const delta = start.width - nw
      x = start.x + delta
      width = nw
      break
    }
    case 'n': {
      const nh = Math.max(MIN_NOTE_HEIGHT, start.height - dy)
      const delta = start.height - nh
      y = start.y + delta
      height = nh
      break
    }
    case 'ne': {
      const nh = Math.max(MIN_NOTE_HEIGHT, start.height - dy)
      const deltaH = start.height - nh
      y = start.y + deltaH
      height = nh
      width = Math.max(MIN_NOTE_WIDTH, start.width + dx)
      break
    }
    case 'nw': {
      const nw = Math.max(MIN_NOTE_WIDTH, start.width - dx)
      const deltaW = start.width - nw
      x = start.x + deltaW
      width = nw
      const nh = Math.max(MIN_NOTE_HEIGHT, start.height - dy)
      const deltaH = start.height - nh
      y = start.y + deltaH
      height = nh
      break
    }
    case 'sw': {
      const nw = Math.max(MIN_NOTE_WIDTH, start.width - dx)
      const deltaW = start.width - nw
      x = start.x + deltaW
      width = nw
      height = Math.max(MIN_NOTE_HEIGHT, start.height + dy)
      break
    }
  }

  return { x, y, width, height }
}
