export interface Position {
  line: number
  column: number
}

export interface Selection {
  start: Position
  end: Position
}

export type FormatType = 'bold' | 'italic' | 'h1' | 'h2' | 'h3' | 'link' | 'image' | 'code' | 'table'

export interface EditorState {
  content: string
  cursorPosition: Position
  selection: Selection | null
  scrollPosition: { top: number; left: number }
  undoStack: string[]
  redoStack: string[]
}