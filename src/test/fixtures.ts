import type { Note } from '../types/note'

export function makeNote(overrides: Partial<Note> = {}): Note {
  return {
    id: 'note-test-1',
    x: 0,
    y: 0,
    width: 200,
    height: 160,
    text: '',
    color: '#fef08a',
    zIndex: 1,
    ...overrides,
  }
}
