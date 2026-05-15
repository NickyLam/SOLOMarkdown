import Editor from '@monaco-editor/react'
import { useEditorStore } from '../../stores/editorStore'
import { useThemeStore } from '../../stores/themeStore'
import { useFileStore } from '../../stores/fileStore'
import { useCallback } from 'react'
import type { editor } from 'monaco-editor'

export function EditorPanel() {
  const { content, setContent, setCursorPosition, setOutlineData, setEditorRef, formatText } = useEditorStore()
  const { editorTheme } = useThemeStore()
  const { setDirty } = useFileStore()

  const extractOutline = useCallback((text: string) => {
    const lines = text.split('\n')
    const outline: { level: number; text: string; line: number }[] = []

    lines.forEach((line, index) => {
      const match = line.match(/^(#{1,6})\s+(.+)$/)
      if (match) {
        outline.push({
          level: match[1].length,
          text: match[2],
          line: index + 1,
        })
      }
    })

    setOutlineData(outline)
  }, [setOutlineData])

  const handleEditorMount = useCallback((editor: editor.IStandaloneCodeEditor) => {
    setEditorRef(editor)

    editor.onDidChangeCursorPosition((e) => {
      setCursorPosition({
        line: e.position.lineNumber,
        column: e.position.column,
      })
    })

    editor.onDidChangeModelContent(() => {
      const value = editor.getValue()
      setContent(value)
      extractOutline(value)
      setDirty(true)
    })

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyB, () => {
      formatText('bold')
    })

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyI, () => {
      formatText('italic')
    })

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Digit1, () => {
      formatText('h1')
    })

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Digit2, () => {
      formatText('h2')
    })

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Digit3, () => {
      formatText('h3')
    })

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyK, () => {
      formatText('link')
    })

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyB, () => {
      useEditorStore.getState().toggleSidebar()
    })
  }, [setContent, setCursorPosition, setEditorRef, extractOutline, formatText, setDirty])

  return (
    <div className="h-full w-full">
      <Editor
        height="100%"
        defaultLanguage="markdown"
        language="markdown"
        value={content}
        theme={editorTheme}
        onMount={handleEditorMount}
        options={{
          fontSize: 14,
          fontFamily: 'JetBrains Mono, Consolas, monospace',
          minimap: { enabled: false },
          wordWrap: 'on',
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          renderWhitespace: 'selection',
          padding: { top: 8 },
        }}
      />
    </div>
  )
}