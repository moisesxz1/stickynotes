import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STORAGE_KEY } from '../constants'
import { makeNote } from '../test/fixtures'
import { useStickyNotes } from './useStickyNotes'

const { saveAll, ensureSeeded } = vi.hoisted(() => ({
  saveAll: vi.fn().mockResolvedValue(undefined),
  ensureSeeded: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('../api/mockNotesApi', () => ({
  mockNotesApi: {
    ensureSeededFromAppStorage: ensureSeeded,
    saveAll,
    loadAll: vi.fn(),
  },
}))

let uuid = 0

async function flushTimers(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
    await Promise.resolve()
  })
}

describe('useStickyNotes', () => {
  beforeEach(() => {
    localStorage.clear()
    uuid = 0
    vi.stubGlobal('crypto', {
      randomUUID: () => `id-${++uuid}`,
    })
    vi.clearAllMocks()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('hydrates from localStorage on mount (persistence)', () => {
    const stored = [makeNote({ id: 'persisted', text: 'hello', zIndex: 3 })]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
    const { result } = renderHook(() => useStickyNotes())
    expect(result.current.notes).toEqual(stored)
  })

  it('treats invalid storage as empty notes', () => {
    localStorage.setItem(STORAGE_KEY, 'not-json')
    const { result } = renderHook(() => useStickyNotes())
    expect(result.current.notes).toEqual([])
  })

  it('creates a note at the specified position and size (core requirement)', async () => {
    const { result } = renderHook(() => useStickyNotes())
    await flushTimers(600)
    saveAll.mockClear()

    act(() =>
      result.current.createNote({
        x: 12,
        y: 34,
        width: 240,
        height: 190,
      }),
    )

    expect(result.current.notes).toHaveLength(1)
    expect(result.current.notes[0]).toMatchObject({
      id: 'id-1',
      x: 12,
      y: 34,
      width: 240,
      height: 190,
      text: '',
    })

    await flushTimers(600)
    expect(saveAll).toHaveBeenCalled()
    expect(saveAll.mock.calls.at(-1)?.[0]).toEqual(result.current.notes)
  })

  it('clamps size to minimums and position to non-negative', () => {
    const { result } = renderHook(() => useStickyNotes())
    act(() =>
      result.current.createNote({
        x: -40,
        y: -10,
        width: 50,
        height: 50,
      }),
    )
    const n = result.current.notes[0]
    expect(n.x).toBe(0)
    expect(n.y).toBe(0)
    expect(n.width).toBeGreaterThanOrEqual(140)
    expect(n.height).toBeGreaterThanOrEqual(120)
  })

  it('updates note fields (move / text edit / color customization)', () => {
    const { result } = renderHook(() => useStickyNotes())
    act(() => result.current.createNote({ x: 0, y: 0, width: 200, height: 160 }))
    const id = result.current.notes[0].id
    act(() =>
      result.current.updateNote(id, {
        x: 99,
        y: 88,
        text: 'edited',
        color: '#bbf7d0',
      }),
    )
    expect(result.current.notes[0]).toMatchObject({
      x: 99,
      y: 88,
      text: 'edited',
      color: '#bbf7d0',
    })
  })

  it('deletes a note', () => {
    const { result } = renderHook(() => useStickyNotes())
    act(() => result.current.createNote({ x: 0, y: 0, width: 200, height: 160 }))
    const id = result.current.notes[0].id
    act(() => result.current.deleteNote(id))
    expect(result.current.notes).toEqual([])
  })

  it('brings a note to the front (layering / z-index)', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        makeNote({ id: 'a', zIndex: 1 }),
        makeNote({ id: 'b', zIndex: 2 }),
      ]),
    )
    const { result } = renderHook(() => useStickyNotes())
    act(() => result.current.bringToFront('a'))
    const a = result.current.notes.find((n) => n.id === 'a')
    const b = result.current.notes.find((n) => n.id === 'b')
    expect(a!.zIndex).toBeGreaterThan(b!.zIndex)
  })

  it('writes notes to localStorage when state changes', () => {
    const { result } = renderHook(() => useStickyNotes())
    act(() => result.current.createNote({ x: 5, y: 5, width: 200, height: 160 }))
    const raw = localStorage.getItem(STORAGE_KEY)
    expect(raw).not.toBeNull()
    const parsed = JSON.parse(raw!) as unknown[]
    expect(parsed).toHaveLength(1)
    expect(parsed[0]).toMatchObject({ x: 5, y: 5 })
  })
})
