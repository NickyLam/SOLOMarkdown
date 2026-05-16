import { useEditorStore } from '../../stores/editorStore'

export function Sidebar() {
  const { outlineData, goToLine } = useEditorStore()

  const handleItemClick = (line: number) => {
    goToLine(line)
  }

  return (
    <aside className="w-48 bg-dark-surface border-r border-dark-border overflow-auto">
      <div className="p-2 text-sm font-medium text-dark-muted uppercase">Outline</div>
      <nav className="px-2">
        {outlineData.length === 0 ? (
          <div className="text-sm text-dark-muted py-2">No headings found</div>
        ) : (
          outlineData.map((item, index) => (
            <button
              key={index}
              onClick={() => handleItemClick(item.line)}
              className="w-full text-left py-1 px-2 text-sm text-dark-text hover:bg-dark-border hover:text-white rounded truncate transition-colors"
              style={{ paddingLeft: `${(item.level - 1) * 8 + 8}px` }}
              title={`${item.text} (Line ${item.line})`}
            >
              {item.text}
            </button>
          ))
        )}
      </nav>
    </aside>
  )
}