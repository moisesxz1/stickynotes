import type { Note } from '../types/note'
import { STORAGE_KEY } from '../constants'

/**
 * Async mock REST layer: simulates network latency and persists to localStorage
 * under a separate key so the "API" path is explicit in devtools.
 */
const MOCK_SERVER_KEY = 'sticky-notes-mock-api-v1'

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const mockNotesApi = {
  async saveAll(notes: Note[]): Promise<void> {
    await delay(320 + Math.random() * 280)
    localStorage.setItem(MOCK_SERVER_KEY, JSON.stringify(notes))
  },

  async loadAll(): Promise<Note[] | null> {
    await delay(200 + Math.random() * 150)
    const raw = localStorage.getItem(MOCK_SERVER_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as Note[]
    } catch {
      return null
    }
  },

  /** Hydrate mock "server" from the primary app storage if empty (first run). */
  async ensureSeededFromAppStorage(): Promise<void> {
    await delay(80)
    if (localStorage.getItem(MOCK_SERVER_KEY)) return
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) localStorage.setItem(MOCK_SERVER_KEY, raw)
  },
}
