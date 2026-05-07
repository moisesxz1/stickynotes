import { noteShouldTrash, rectsOverlapRatio } from './geometry'

function rect(x: number, y: number, width: number, height: number): DOMRect {
  return new DOMRect(x, y, width, height)
}

describe('rectsOverlapRatio', () => {
  it('returns 0 when rectangles do not overlap', () => {
    const a = rect(0, 0, 100, 100)
    const b = rect(200, 200, 50, 50)
    expect(rectsOverlapRatio(a, b)).toBe(0)
  })

  it('returns overlap fraction relative to first rect area', () => {
    const note = rect(0, 0, 100, 100)
    const trash = rect(50, 50, 100, 100)
    const overlap = 50 * 50
    expect(rectsOverlapRatio(note, trash)).toBeCloseTo(overlap / 10_000, 6)
  })

  it('returns 0 when first rect has zero area', () => {
    const a = rect(0, 0, 0, 100)
    const b = rect(0, 0, 10, 10)
    expect(rectsOverlapRatio(a, b)).toBe(0)
  })
})

describe('noteShouldTrash', () => {
  it('is false when overlap is small and the note center is not over the trash', () => {
    const note = rect(0, 0, 100, 100)
    const trash = rect(80, 80, 100, 100)
    expect(rectsOverlapRatio(note, trash)).toBeLessThan(0.22)
    expect(noteShouldTrash(note, trash)).toBe(false)
  })

  it('is true when enough of the note overlaps the trash zone (area rule)', () => {
    const note = rect(0, 0, 100, 100)
    const trash = rect(40, 40, 100, 100)
    expect(rectsOverlapRatio(note, trash)).toBeGreaterThanOrEqual(0.22)
    expect(noteShouldTrash(note, trash)).toBe(true)
  })

  it('is true when the note center lies inside the trash even if the note is much larger than the trash', () => {
    const note = rect(0, 0, 300, 300)
    const trash = rect(140, 140, 40, 40)
    expect(rectsOverlapRatio(note, trash)).toBeLessThan(0.22)
    expect(noteShouldTrash(note, trash)).toBe(true)
  })
})
