export const NOTE_COLORS = [
  '#fef08a',
  '#fbcfe8',
  '#bfdbfe',
  '#bbf7d0',
  '#e9d5ff',
  '#fed7aa',
] as const

export const DEFAULT_NOTE = {
  width: 220,
  height: 200,
  color: NOTE_COLORS[0],
} as const

export const MIN_NOTE_WIDTH = 140
export const MIN_NOTE_HEIGHT = 120

export const STORAGE_KEY = 'sticky-notes-app-v1'
