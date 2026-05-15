import { useEditorStore } from '../../stores/editorStore'

const formatActions = [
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

export function Toolbar() {
  const { toggleSidebar, sidebarVisible } = useEditorStore()

  return (
    <div className="h-10 flex items-center gap-1 px-2 bg-dark-surface border-b border-dark-border">
      <button
        onClick={toggleSidebar}
        className="toolbar-button"
        title="Toggle Sidebar"
      >
        {sidebarVisible ? '◀' : '▶'}
      </button>
      <div className="flex items-center gap-1 ml-2">
        {formatActions.map((action) => (
          <button
            key={action.format}
            className="toolbar-button font-mono"
            title={action.title}
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  )
}