import { useCallback, useEffect, useRef, useState } from 'react'
import type { Note } from '../types/note'
import { NOTE_COLORS, STORAGE_KEY, MIN_NOTE_HEIGHT, MIN_NOTE_WIDTH } from '../constants'
import { mockNotesApi } from '../api/mockNotesApi'

type SyncStatus = 'idle' | 'syncing' | 'saved' | 'error'

function loadFromStorage(): Note[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed as Note[]
  } catch {
    return []
  }
}

function saveToStorage(notes: Note[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
}

export function useStickyNotes() {
  const [notes, setNotes] = useState<Note[]>(() => loadFromStorage())
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle')
  const apiTimerRef = useRef<number | null>(null)

  useEffect(() => {
    saveToStorage(notes)
  }, [notes])

  useEffect(() => {
    void mockNotesApi.ensureSeededFromAppStorage()
  }, [])

  const scheduleApiSave = useCallback((snapshot: Note[]) => {
    if (apiTimerRef.current !== null) window.clearTimeout(apiTimerRef.current)
    apiTimerRef.current = window.setTimeout(() => {
      apiTimerRef.current = null
      setSyncStatus('syncing')
      void mockNotesApi
        .saveAll(snapshot)
        .then(() => {
          setSyncStatus('saved')
          window.setTimeout(() => {
            setSyncStatus((s) => (s === 'saved' ? 'idle' : s))
          }, 1600)
        })
        .catch(() => setSyncStatus('error'))
    }, 500)
  }, [])

  useEffect(() => {
    scheduleApiSave(notes)
  }, [notes, scheduleApiSave])

  useEffect(
    () => () => {
      if (apiTimerRef.current !== null) window.clearTimeout(apiTimerRef.current)
    },
    [],
  )

  const createNote = useCallback(
    (opts: { x: number; y: number; width: number; height: number }) => {
      setNotes((prev) => {
        const z = prev.reduce((m, n) => Math.max(m, n.zIndex), 0) + 1
        const width = Math.max(MIN_NOTE_WIDTH, Math.round(opts.width))
        const height = Math.max(MIN_NOTE_HEIGHT, Math.round(opts.height))
        const note: Note = {
          id: crypto.randomUUID(),
          x: Math.max(0, Math.round(opts.x)),
          y: Math.max(0, Math.round(opts.y)),
          width,
          height,
          text: '',
          color: NOTE_COLORS[prev.length % NOTE_COLORS.length],
          zIndex: z,
        }
        return [...prev, note]
      })
    },
    [],
  )

  const updateNote = useCallback((id: string, patch: Partial<Note>) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n)))
  }, [])

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const bringToFront = useCallback((id: string) => {
    setNotes((prev) => {
      const z = prev.reduce((m, n) => Math.max(m, n.zIndex), 0) + 1
      return prev.map((n) => (n.id === id ? { ...n, zIndex: z } : n))
    })
  }, [])

  return { notes, createNote, updateNote, deleteNote, bringToFront, syncStatus }
}
