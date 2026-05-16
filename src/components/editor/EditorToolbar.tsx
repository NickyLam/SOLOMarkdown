import { useEditorStore } from '../../stores/editorStore'
import type { FormatType } from '../../types/editor'
import { ShortcutHelp } from './ShortcutHelp'
import { SearchReplace } from './SearchReplace'

interface FormatAction {
  label: string
  title: string
  format: FormatType
  icon?: string
}

const formatActions: FormatAction[] = [
  { label: 'B', title: 'Bold (Ctrl+B)', format: 'bold' },
  { label: 'I', title: 'Italic (Ctrl+I)', format: 'italic' },
  { label: 'H1', title: 'Heading 1', format: 'h1' },
  { label: 'H2', title: 'Heading 2', format: 'h2' },
  { label: 'H3', title: 'Heading 3', format: 'h3' },
  { label: '🔗', title: 'Link', format: 'link' },
  { label: '📷', title: 'Image', format: 'image' },
  { label: '📝', title: 'Code Block', format: 'code' },
  { label: '📋', title: 'Table', format: 'table' },
]

export function EditorToolbar() {
  const { formatText, toggleSidebar, sidebarVisible } = useEditorStore()

  return (
    <div className="h-10 flex items-center gap-1 px-2 bg-dark-surface border-b border-dark-border relative">
      <button
        onClick={toggleSidebar}
        className="toolbar-button"
        title="Toggle Sidebar (Ctrl+Shift+B)"
      >
        {sidebarVisible ? '◀' : '▶'}
      </button>
      <div className="w-px h-6 bg-dark-border mx-2" />
      <div className="flex items-center gap-1">
        {formatActions.map((action) => (
          <button
            key={action.format}
            onClick={() => formatText(action.format)}
            className="toolbar-button font-mono"
            title={action.title}
          >
            {action.label}
          </button>
        ))}
      </div>
      <div className="flex-1" />
      <SearchReplace />
      <ShortcutHelp />
    </div>
  )
}