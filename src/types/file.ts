export interface FileContent {
  content: string
  path: string
  name: string
}

export interface FileInfo {
  path: string
  name: string
  size: number
  lastModified: Date
}

export type ExportFormat = 'html' | 'pdf'