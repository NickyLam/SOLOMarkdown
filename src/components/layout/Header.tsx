import { useFileStore } from '../../stores/fileStore'
import { useThemeStore } from '../../stores/themeStore'

export function Header() {
  const { fileName, isDirty } = useFileStore()
  const { theme, toggleTheme } = useThemeStore()

  return (
    <header className="h-8 flex items-center justify-between px-4 bg-dark-surface border-b border-dark-border">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-dark-text">{fileName}</span>
        {isDirty && <span className="text-dark-muted">*</span>}
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="toolbar-button"
          title="Toggle Theme"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  )
}