import { useState } from 'react'

interface ShortcutItem {
  key: string
  description: string
  category: string
}

const shortcuts: ShortcutItem[] = [
  { key: 'Ctrl+B', description: 'Bold', category: 'Formatting' },
  { key: 'Ctrl+I', description: 'Italic', category: 'Formatting' },
  { key: 'Ctrl+1', description: 'Heading 1', category: 'Formatting' },
  { key: 'Ctrl+2', description: 'Heading 2', category: 'Formatting' },
  { key: 'Ctrl+3', description: 'Heading 3', category: 'Formatting' },
  { key: 'Ctrl+K', description: 'Insert Link', category: 'Formatting' },
  { key: 'Ctrl+Shift+B', description: 'Toggle Sidebar', category: 'View' },
  { key: 'Ctrl+S', description: 'Save File', category: 'File' },
  { key: 'Ctrl+O', description: 'Open File', category: 'File' },
  { key: 'Ctrl+N', description: 'New File', category: 'File' },
  { key: 'Ctrl+Shift+S', description: 'Save As', category: 'File' },
]

export function ShortcutHelp() {
  const [isVisible, setIsVisible] = useState(false)

  const groupedShortcuts = shortcuts.reduce((acc, shortcut) => {
    const category = shortcut.category
    if (!acc[category]) {
      acc[category] = []
    }
    acc[category]!.push(shortcut)
    return acc
  }, {} as Record<string, ShortcutItem[]>)

  return (
    <>
      <button
        onClick={() => setIsVisible(true)}
        className="toolbar-button ml-2"
        title="Keyboard Shortcuts (?)"
      >
        ⌨️
      </button>

      {isVisible && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setIsVisible(false)}
        >
          <div
            className="bg-dark-surface border border-dark-border rounded-lg p-6 max-w-md w-full mx-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-dark-text">Keyboard Shortcuts</h2>
              <button
                onClick={() => setIsVisible(false)}
                className="text-dark-muted hover:text-dark-text"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {Object.entries(groupedShortcuts).map(([category, items]) => (
                <div key={category}>
                  <h3 className="text-sm font-medium text-dark-muted mb-2 uppercase">
                    {category}
                  </h3>
                  <div className="space-y-1">
                    {items.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between py-1"
                      >
                        <span className="text-dark-text">{item.description}</span>
                        <kbd className="px-2 py-1 bg-dark-bg border border-dark-border rounded text-sm font-mono text-dark-muted">
                          {item.key}
                        </kbd>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-dark-border text-center text-sm text-dark-muted">
              Press <kbd className="px-1 py-0.5 bg-dark-bg border border-dark-border rounded">?</kbd> to toggle this panel
            </div>
          </div>
        </div>
      )}
    </>
  )
}