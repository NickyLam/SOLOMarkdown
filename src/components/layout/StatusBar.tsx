import { useEditorStore } from '../../stores/editorStore'
import { useFileStore } from '../../stores/fileStore'
import { useState } from 'react'

const shortcuts = [
  { key: 'Ctrl+B', action: 'Bold' },
  { key: 'Ctrl+I', action: 'Italic' },
  { key: 'Ctrl+1', action: 'Heading 1' },
  { key: 'Ctrl+2', action: 'Heading 2' },
  { key: 'Ctrl+3', action: 'Heading 3' },
  { key: 'Ctrl+K', action: 'Link' },
  { key: 'Ctrl+Shift+B', action: 'Toggle Sidebar' },
]

export function StatusBar() {
  const { cursorPosition, content } = useEditorStore()
  const { filePath, isDirty } = useFileStore()
  const [showShortcuts, setShowShortcuts] = useState(false)

  const wordCount = content ? content.split(/\s+/).filter(Boolean).length : 0
  const charCount = content ? content.length : 0

  return (
    <footer className="h-6 flex items-center justify-between px-4 bg-dark-surface border-t border-dark-border text-xs text-dark-muted relative">
      <div className="flex items-center gap-4">
        <span>Ln {cursorPosition.line}, Col {cursorPosition.column}</span>
        <span>{wordCount} words</span>
        <span>{charCount} chars</span>
        <span>Markdown</span>
      </div>
      <div className="flex items-center gap-4">
        <span className={isDirty ? 'text-yellow-500' : ''}>
          {filePath || 'Not saved'}
          {isDirty && ' *'}
        </span>
        <span>UTF-8</span>
        <button
          onClick={() => setShowShortcuts(!showShortcuts)}
          className="hover:text-dark-text transition-colors"
        >
          Shortcuts
        </button>
      </div>
      
      {showShortcuts && (
        <div className="absolute bottom-full right-4 mb-1 bg-dark-bg border border-dark-border rounded-lg p-3 shadow-lg z-50">
          <div className="text-sm font-medium text-dark-text mb-2">Keyboard Shortcuts</div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            {shortcuts.map((s) => (
              <div key={s.key} className="flex items-center gap-2">
                <span className="font-mono text-dark-accent">{s.key}</span>
                <span className="text-dark-muted">{s.action}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </footer>
  )
}