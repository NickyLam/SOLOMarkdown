export type ThemeType = 'dark' | 'light'

export interface ThemeConfig {
  name: ThemeType
  editorTheme: 'vs-dark' | 'vs-light'
  previewTheme: 'dark' | 'light'
}

export interface ThemeColors {
  bg: string
  surface: string
  border: string
  text: string
  muted: string
  accent: string
}