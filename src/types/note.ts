export type Note = {
  id: string
  x: number
  y: number
  width: number
  height: number
  text: string
  color: string
  zIndex: number
}

export type ResizeHandleDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'
