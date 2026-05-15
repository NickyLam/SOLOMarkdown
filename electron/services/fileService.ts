import { BrowserWindow } from 'electron';
import * as fs from 'fs';
import * as path from 'path';
import { app } from 'electron';

interface FileResult {
  success: boolean;
  content?: string;
  filePath?: string;
  fileName?: string;
  error?: string;
  canceled?: boolean;
}

interface ExportResult {
  success: boolean;
  filePath?: string;
  error?: string;
  canceled?: boolean;
}

export class FileService {
  private mainWindow: BrowserWindow;
  private recentFiles: string[] = [];
  private maxRecentFiles = 10;
  private recentFilesPath: string;

  constructor(mainWindow: BrowserWindow) {
    this.mainWindow = mainWindow;
    this.recentFilesPath = path.join(app.getPath('userData'), 'recent-files.json');
    this.loadRecentFiles();
  }

  private loadRecentFiles(): void {
    try {
      if (fs.existsSync(this.recentFilesPath)) {
        const data = fs.readFileSync(this.recentFilesPath, 'utf-8');
        this.recentFiles = JSON.parse(data);
      }
    } catch (error) {
      console.error('Failed to load recent files:', error);
      this.recentFiles = [];
    }
  }

  saveRecentFiles(): void {
    try {
      fs.writeFileSync(this.recentFilesPath, JSON.stringify(this.recentFiles, null, 2));
    } catch (error) {
      console.error('Failed to save recent files:', error);
    }
  }

  private addToRecentFiles(filePath: string): void {
    this.recentFiles = this.recentFiles.filter(f => f !== filePath);
    this.recentFiles.unshift(filePath);
    if (this.recentFiles.length > this.maxRecentFiles) {
      this.recentFiles = this.recentFiles.slice(0, this.maxRecentFiles);
    }
    this.saveRecentFiles();
  }

  getRecentFiles(): string[] {
    return this.recentFiles.filter(f => fs.existsSync(f));
  }

  async readFile(filePath: string): Promise<FileResult> {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const fileName = path.basename(filePath);
      
      this.addToRecentFiles(filePath);
      this.mainWindow.webContents.send('file:opened', { filePath, fileName });

      return {
        success: true,
        content,
        filePath,
        fileName,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to read file',
      };
    }
  }

  async saveFile(filePath: string, content: string): Promise<FileResult> {
    try {
      fs.writeFileSync(filePath, content, 'utf-8');
      const fileName = path.basename(filePath);
      
      this.addToRecentFiles(filePath);
      this.mainWindow.webContents.send('file:saved', { filePath, fileName });

      return {
        success: true,
        filePath,
        fileName,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to save file',
      };
    }
  }

  async exportHtml(filePath: string, content: string): Promise<ExportResult> {
    try {
      const htmlContent = this.generateHtml(content);
      fs.writeFileSync(filePath, htmlContent, 'utf-8');
      return { success: true, filePath };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to export HTML',
      };
    }
  }

  private generateHtml(markdownContent: string): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Exported Markdown</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      max-width: 900px;
      margin: 0 auto;
      padding: 40px 20px;
      line-height: 1.6;
      color: #333;
    }
    pre {
      background: #f6f8fa;
      padding: 16px;
      border-radius: 6px;
      overflow-x: auto;
    }
    code {
      font-family: 'Fira Code', 'Consolas', monospace;
    }
    .katex-display {
      margin: 1em 0;
    }
  </style>
</head>
<body>
  <div id="content"></div>
  <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
  <script>
    const markdown = ${JSON.stringify(markdownContent)};
    document.getElementById('content').innerHTML = marked.parse(markdown);
  </script>
</body>
</html>`;
  }
}
