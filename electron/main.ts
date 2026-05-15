import { app, BrowserWindow, ipcMain, dialog, Menu, shell } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { FileService } from './services/fileService.js';
import { MenuService } from './services/menuService.js';

let mainWindow: BrowserWindow | null = null;
let fileService: FileService;
let menuService: MenuService;

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    backgroundColor: '#1e1e1e',
    show: false,
  });

  fileService = new FileService(mainWindow);
  menuService = new MenuService(mainWindow);

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5176');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('http://localhost:5176') && !url.startsWith('file://')) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  setupIpcHandlers();
}

function setupIpcHandlers(): void {
  ipcMain.handle('file:open', async () => {
    const result = await dialog.showOpenDialog(mainWindow!, {
      properties: ['openFile'],
      filters: [
        { name: 'Markdown', extensions: ['md', 'markdown', 'txt'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });

    if (result.canceled || result.filePaths.length === 0) {
      return { success: false, canceled: true };
    }

    const filePath = result.filePaths[0];
    return fileService.readFile(filePath);
  });

  ipcMain.handle('file:save', async (_, { filePath, content }) => {
    return fileService.saveFile(filePath, content);
  });

  ipcMain.handle('file:saveAs', async (_, { content, defaultPath }) => {
    const result = await dialog.showSaveDialog(mainWindow!, {
      defaultPath: defaultPath || 'untitled.md',
      filters: [
        { name: 'Markdown', extensions: ['md'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });

    if (result.canceled || !result.filePath) {
      return { success: false, canceled: true };
    }

    return fileService.saveFile(result.filePath, content);
  });

  ipcMain.handle('file:exportHtml', async (_, { content, defaultPath }) => {
    const result = await dialog.showSaveDialog(mainWindow!, {
      defaultPath: defaultPath ? defaultPath.replace(/\.md$/, '.html') : 'export.html',
      filters: [
        { name: 'HTML', extensions: ['html'] },
      ],
    });

    if (result.canceled || !result.filePath) {
      return { success: false, canceled: true };
    }

    return fileService.exportHtml(result.filePath, content);
  });

  ipcMain.handle('file:readDropped', async (_, filePath: string) => {
    if (filePath && fs.existsSync(filePath)) {
      return fileService.readFile(filePath);
    }
    return { success: false, error: 'File not found' };
  });

  ipcMain.handle('file:getRecent', async () => {
    return fileService.getRecentFiles();
  });

  ipcMain.on('file:setDirty', (_, isDirty: boolean) => {
    if (mainWindow) {
      const title = mainWindow.getTitle();
      if (isDirty && !title.endsWith(' *')) {
        mainWindow.setTitle(`${title} *`);
      } else if (!isDirty && title.endsWith(' *')) {
        mainWindow.setTitle(title.slice(0, -2));
      }
    }
  });

  ipcMain.on('file:setTitle', (_, fileName: string) => {
    if (mainWindow) {
      mainWindow.setTitle(`${fileName} - SoloMarkdown`);
    }
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  fileService?.saveRecentFiles();
});
