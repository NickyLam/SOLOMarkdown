import Editor from '@monaco-editor/react'
import { useEditorStore } from '../../stores/editorStore'
import { useThemeStore } from '../../stores/themeStore'
import { useFileStore } from '../../stores/fileStore'
import { useCallback, useMemo } from 'react'
import * as monaco from 'monaco-editor'
import type { editor } from 'monaco-editor'

export function EditorPanel() {
  const { content, setContent, setCursorPosition, setOutlineData, setEditorRef, formatText } = useEditorStore()
  const { editorTheme } = useThemeStore()
  const { setDirty } = useFileStore()

  const extractOutline = useCallback((text: string) => {
    const lines = text.split('\n')
    const outline: { level: number; text: string; line: number }[] = []

    const maxLines = Math.min(lines.length, 10000)
    for (let i = 0; i < maxLines; i++) {
      const line = lines[i]
      if (!line) continue
      const match = line.match(/^(#{1,6})\s+(.+)$/)
      if (match && match[1] && match[2]) {
        outline.push({
          level: match[1].length,
          text: match[2],
          line: i + 1,
        })
      }
    }

    setOutlineData(outline)
  }, [setOutlineData])

  const debouncedExtractOutline = useMemo(() => {
    let timeoutId: NodeJS.Timeout | null = null
    return (text: string) => {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
      timeoutId = setTimeout(() => {
        extractOutline(text)
      }, 300)
    }
  }, [extractOutline])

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
      debouncedExtractOutline(value)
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
  }, [setContent, setCursorPosition, setEditorRef, debouncedExtractOutline, formatText, setDirty])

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
          largeFileOptimizations: true,
          foldingStrategy: 'auto',
          foldingMaximumRegions: 5000,
          maxTokenizationLineLength: 10000,
          renderLineHighlight: 'all',
          scrollbar: {
            verticalScrollbarSize: 10,
            horizontalScrollbarSize: 10,
            useShadows: false,
          },
          overviewRulerLanes: 0,
          hideCursorInOverviewRuler: true,
          overviewRulerBorder: false,
        }}
      />
    </div>
  )
}