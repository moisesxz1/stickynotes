import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STORAGE_KEY } from '../constants'
import { makeNote } from '../test/fixtures'
import { mockNotesApi } from './mockNotesApi'

describe('mockNotesApi', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
    vi.spyOn(Math, 'random').mockReturnValue(0)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('saveAll persists asynchronously after a delay', async () => {
    const notes = [makeNote({ id: 'a' })]
    const p = mockNotesApi.saveAll(notes)
    expect(localStorage.getItem('sticky-notes-mock-api-v1')).toBeNull()
    await vi.advanceTimersByTimeAsync(320)
    await p
    const raw = localStorage.getItem('sticky-notes-mock-api-v1')
    expect(raw).not.toBeNull()
    expect(JSON.parse(raw!)).toEqual(notes)
  })

  it('ensureSeededFromAppStorage copies app storage into mock server key when server empty', async () => {
    const stored = [makeNote({ id: 'seed' })]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
    const p = mockNotesApi.ensureSeededFromAppStorage()
    await vi.advanceTimersByTimeAsync(80)
    await p
    const raw = localStorage.getItem('sticky-notes-mock-api-v1')
    expect(JSON.parse(raw!)).toEqual(stored)
  })

  it('ensureSeededFromAppStorage does not overwrite existing mock server data', async () => {
    const server = [makeNote({ id: 'server' })]
    localStorage.setItem('sticky-notes-mock-api-v1', JSON.stringify(server))
    localStorage.setItem(STORAGE_KEY, JSON.stringify([makeNote({ id: 'app' })]))
    const p = mockNotesApi.ensureSeededFromAppStorage()
    await vi.advanceTimersByTimeAsync(80)
    await p
    expect(JSON.parse(localStorage.getItem('sticky-notes-mock-api-v1')!)).toEqual(server)
  })

  it('loadAll returns null when mock server key is empty', async () => {
    const p = mockNotesApi.loadAll()
    await vi.advanceTimersByTimeAsync(200)
    await expect(p).resolves.toBeNull()
  })

  it('loadAll returns parsed notes after delay', async () => {
    const notes = [makeNote({ id: 'x' })]
    localStorage.setItem('sticky-notes-mock-api-v1', JSON.stringify(notes))
    const p = mockNotesApi.loadAll()
    await vi.advanceTimersByTimeAsync(200)
    await expect(p).resolves.toEqual(notes)
  })
})
