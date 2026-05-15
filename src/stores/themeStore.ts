import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type ThemeType = 'dark' | 'light'

interface ThemeState {
  theme: ThemeType
  editorTheme: 'vs-dark' | 'vs-light'
  toggleTheme: () => void
  setTheme: (theme: ThemeType) => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'dark',
      editorTheme: 'vs-dark',
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'dark' ? 'light' : 'dark',
          editorTheme: state.editorTheme === 'vs-dark' ? 'vs-light' : 'vs-dark',
        })),
      setTheme: (theme) =>
        set({
          theme,
          editorTheme: theme === 'dark' ? 'vs-dark' : 'vs-light',
        }),
    }),
    {
      name: 'theme-storage',
    }
  )
)