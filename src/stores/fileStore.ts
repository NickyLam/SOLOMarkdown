import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface FileState {
  filePath: string | null
  fileName: string
  content: string
  isDirty: boolean
  recentFiles: string[]
  setFile: (path: string, name: string) => void
  setContent: (content: string) => void
  setDirty: (dirty: boolean) => void
  addRecentFile: (path: string) => void
  clearFile: () => void
}

export const useFileStore = create<FileState>()(
  persist(
    (set) => ({
      filePath: null,
      fileName: 'Untitled.md',
      content: '',
      isDirty: false,
      recentFiles: [],
      setFile: (path, name) => set({ filePath: path, fileName: name, isDirty: false }),
      setContent: (content) => set({ content }),
      setDirty: (dirty) => set({ isDirty: dirty }),
      addRecentFile: (path) =>
        set((state) => ({
          recentFiles: [path, ...state.recentFiles.filter((p) => p !== path)].slice(0, 10),
        })),
      clearFile: () => set({ filePath: null, fileName: 'Untitled.md', content: '', isDirty: false }),
    }),
    {
      name: 'file-storage',
    }
  )
)