import { MIN_NOTE_HEIGHT, MIN_NOTE_WIDTH } from '../constants'
import { makeNote } from '../test/fixtures'
import { applyResize } from './resize'

describe('applyResize', () => {
  const start = makeNote({ x: 40, y: 50, width: 200, height: 180 })

  it('grows east and south from fixed top-left', () => {
    expect(applyResize('e', start, 30, 0)).toMatchObject({ x: 40, y: 50, width: 230, height: 180 })
    expect(applyResize('s', start, 0, 25)).toMatchObject({ x: 40, y: 50, width: 200, height: 205 })
    expect(applyResize('se', start, 10, 20)).toMatchObject({ x: 40, y: 50, width: 210, height: 200 })
  })

  it('west and north keep opposite edges anchored and move origin', () => {
    expect(applyResize('w', start, 40, 0)).toMatchObject({ x: 80, y: 50, width: 160, height: 180 })
    expect(applyResize('n', start, 0, 30)).toMatchObject({ x: 40, y: 80, width: 200, height: 150 })
  })

  it('corner handles combine the correct edges', () => {
    expect(applyResize('ne', start, 20, 40)).toMatchObject({ x: 40, y: 90, width: 220, height: 140 })
    expect(applyResize('nw', start, 30, 20)).toMatchObject({ x: 70, y: 70, width: 170, height: 160 })
    expect(applyResize('sw', start, 25, 15)).toMatchObject({ x: 65, y: 50, width: 175, height: 195 })
  })

  it('enforces minimum width and height', () => {
    const tiny = makeNote({ width: MIN_NOTE_WIDTH, height: MIN_NOTE_HEIGHT })
    expect(applyResize('e', tiny, -500, 0).width).toBe(MIN_NOTE_WIDTH)
    expect(applyResize('s', tiny, 0, -500).height).toBe(MIN_NOTE_HEIGHT)
    expect(applyResize('w', tiny, 500, 0).width).toBe(MIN_NOTE_WIDTH)
    expect(applyResize('n', tiny, 0, 500).height).toBe(MIN_NOTE_HEIGHT)
  })
})
