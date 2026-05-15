import { EditorPanel } from '../editor/EditorPanel'
import { PreviewPanel } from '../preview/PreviewPanel'

export function MainContent() {
  return (
    <main className="flex-1 flex overflow-hidden">
      <div className="w-1/2 border-r border-dark-border">
        <EditorPanel />
      </div>
      <div className="w-1/2">
        <PreviewPanel />
      </div>
    </main>
  )
}