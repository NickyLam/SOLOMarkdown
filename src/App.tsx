import { useEditorStore } from './stores/editorStore'
import { useThemeStore } from './stores/themeStore'
import { useFileStore } from './stores/fileStore'
import { MainContent } from './components/layout/MainContent'
import { Header } from './components/layout/Header'
import { EditorToolbar } from './components/editor/EditorToolbar'
import { StatusBar } from './components/layout/StatusBar'
import { Sidebar } from './components/layout/Sidebar'
import { useEffect } from 'react'
import type { FileAPI } from '../electron/preload'

function App() {
  const { theme } = useThemeStore()
  const { sidebarVisible } = useEditorStore()
  const { setFile, setDirty, clearFile, filePath, content, fileName, setContent: setFileContent } = useFileStore()
  const { setContent } = useEditorStore()

  useEffect(() => {
    const electronFile = (window as unknown as { electronFile: FileAPI }).electronFile

    if (!electronFile) {
      return
    }

    const handleMenuNew = () => {
      if (confirm('Discard unsaved changes and create new file?')) {
        clearFile()
        setContent('')
        electronFile.setTitle('Untitled.md')
      }
    }

    const handleMenuOpen = async () => {
      const result = await electronFile.open()
      if (result.success && result.content !== undefined) {
        setContent(result.content)
        setFileContent(result.content)
        setFile(result.filePath!, result.fileName!)
        electronFile.setTitle(result.fileName!)
        electronFile.setDirty(false)
      }
    }

    const handleMenuSave = async () => {
      if (filePath) {
        const result = await electronFile.save(filePath, content)
        if (result.success) {
          setDirty(false)
          electronFile.setTitle(fileName)
          electronFile.setDirty(false)
        }
      } else {
        handleMenuSaveAs()
      }
    }

    const handleMenuSaveAs = async () => {
      const result = await electronFile.saveAs(content, fileName)
      if (result.success) {
        setFile(result.filePath!, result.fileName!)
        electronFile.setTitle(result.fileName!)
        electronFile.setDirty(false)
      }
    }

    const handleMenuExportHtml = async () => {
      await electronFile.exportHtml(content, fileName)
    }

    const handleFileOpened = (data: { filePath: string; fileName: string }) => {
      setFile(data.filePath, data.fileName)
      electronFile.setTitle(data.fileName)
    }

    const handleFileSaved = (data: { filePath: string; fileName: string }) => {
      setFile(data.filePath, data.fileName)
      setDirty(false)
      electronFile.setTitle(data.fileName)
      electronFile.setDirty(false)
    }

    electronFile.onMenuNew(handleMenuNew)
    electronFile.onMenuOpen(handleMenuOpen)
    electronFile.onMenuSave(handleMenuSave)
    electronFile.onMenuSaveAs(handleMenuSaveAs)
    electronFile.onMenuExportHtml(handleMenuExportHtml)
    electronFile.onFileOpened(handleFileOpened)
    electronFile.onFileSaved(handleFileSaved)

    electronFile.setTitle(fileName)

    return () => {
      electronFile.removeAllListeners('menu:new')
      electronFile.removeAllListeners('menu:open')
      electronFile.removeAllListeners('menu:save')
      electronFile.removeAllListeners('menu:saveAs')
      electronFile.removeAllListeners('menu:exportHtml')
      electronFile.removeAllListeners('file:opened')
      electronFile.removeAllListeners('file:saved')
    }
  }, [filePath, content, fileName, setContent, setFile, setDirty, clearFile, setFileContent])

  useEffect(() => {
    const electronFile = (window as unknown as { electronFile: FileAPI }).electronFile

    if (!electronFile) {
      return
    }

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
    }

    const handleDrop = async (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()

      const files = e.dataTransfer?.files
      if (files && files.length > 0) {
        const file = files[0]
        const filePath = (file as unknown as { path: string }).path

        if (filePath) {
          const result = await electronFile.readDropped(filePath)
          if (result.success && result.content !== undefined) {
            setContent(result.content)
            setFileContent(result.content)
            setFile(result.filePath!, result.fileName!)
            electronFile.setTitle(result.fileName!)
            electronFile.setDirty(false)
          }
        }
      }
    }

    document.addEventListener('dragover', handleDragOver)
    document.addEventListener('drop', handleDrop)

    return () => {
      document.removeEventListener('dragover', handleDragOver)
      document.removeEventListener('drop', handleDrop)
    }
  }, [setContent, setFile, setFileContent])

  const isDirty = useFileStore((state) => state.isDirty)

  useEffect(() => {
    const electronFile = (window as unknown as { electronFile: FileAPI }).electronFile

    if (!electronFile) {
      return
    }

    electronFile.setDirty(isDirty)
  }, [isDirty])

  return (
    <div className={`h-screen w-screen flex flex-col ${theme === 'light' ? 'light' : ''}`}>
      <Header />
      <EditorToolbar />
      <div className="flex-1 flex overflow-hidden">
        {sidebarVisible && <Sidebar />}
        <MainContent />
      </div>
      <StatusBar />
    </div>
  )
}

export default App