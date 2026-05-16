import { create } from 'zustand'
import type { editor } from 'monaco-editor'
import type { FormatType } from '../types/editor'

interface OutlineItem {
  level: number
  text: string
  line: number
}

interface EditorState {
  content: string
  cursorPosition: { line: number; column: number }
  sidebarVisible: boolean
  outlineData: OutlineItem[]
  editorRef: editor.IStandaloneCodeEditor | null
  setContent: (content: string) => void
  setCursorPosition: (position: { line: number; column: number }) => void
  toggleSidebar: () => void
  setOutlineData: (data: OutlineItem[]) => void
  setEditorRef: (ref: editor.IStandaloneCodeEditor) => void
  formatText: (format: FormatType) => void
  goToLine: (line: number) => void
}

const formatTemplates: Record<FormatType, { prefix: string; suffix: string; placeholder?: string }> = {
  bold: { prefix: '**', suffix: '**' },
  italic: { prefix: '*', suffix: '*' },
  h1: { prefix: '# ', suffix: '' },
  h2: { prefix: '## ', suffix: '' },
  h3: { prefix: '### ', suffix: '' },
  link: { prefix: '[', suffix: '](url)', placeholder: 'text' },
  image: { prefix: '![', suffix: '](url)', placeholder: 'alt text' },
  code: { prefix: '```', suffix: '```', placeholder: '\ncode here\n' },
  table: { prefix: '| Header 1 | Header 2 |\n|----------|----------|\n| Cell 1   | Cell 2   |', suffix: '' },
}

export const useEditorStore = create<EditorState>((set, get) => ({
  content: '',
  cursorPosition: { line: 1, column: 1 },
  sidebarVisible: true,
  outlineData: [],
  editorRef: null,
  setContent: (content) => set({ content }),
  setCursorPosition: (position) => set({ cursorPosition: position }),
  toggleSidebar: () => set((state) => ({ sidebarVisible: !state.sidebarVisible })),
  setOutlineData: (data) => set({ outlineData: data }),
  setEditorRef: (ref) => set({ editorRef: ref }),
  formatText: (format) => {
    const editor = get().editorRef
    if (!editor) return

    const template = formatTemplates[format]
    const selection = editor.getSelection()
    if (!selection) return

    const selectedText = editor.getModel()?.getValueInRange(selection) || ''
    const newText = selectedText || template.placeholder || ''

    const insertText = template.prefix + newText + template.suffix

    editor.executeEdits('format', [
      {
        range: selection,
        text: insertText,
        forceMoveMarkers: true,
      },
    ])

    editor.focus()
  },
  goToLine: (line) => {
    const editor = get().editorRef
    if (!editor) return

    editor.revealLineInCenter(line)
    editor.setPosition({ lineNumber: line, column: 1 })
    editor.focus()
  },
}))