import { contextBridge, ipcRenderer } from 'electron';

export interface FileAPI {
  open: () => Promise<{
    success: boolean;
    content?: string;
    filePath?: string;
    fileName?: string;
    error?: string;
    canceled?: boolean;
  }>;
  save: (filePath: string, content: string) => Promise<{
    success: boolean;
    filePath?: string;
    fileName?: string;
    error?: string;
  }>;
  saveAs: (content: string, defaultPath?: string) => Promise<{
    success: boolean;
    filePath?: string;
    fileName?: string;
    error?: string;
    canceled?: boolean;
  }>;
  exportHtml: (content: string, defaultPath?: string) => Promise<{
    success: boolean;
    filePath?: string;
    error?: string;
    canceled?: boolean;
  }>;
  readDropped: (filePath: string) => Promise<{
    success: boolean;
    content?: string;
    filePath?: string;
    fileName?: string;
    error?: string;
  }>;
  getRecent: () => Promise<string[]>;
  setDirty: (isDirty: boolean) => void;
  setTitle: (fileName: string) => void;
  onFileOpened: (callback: (data: { filePath: string; fileName: string }) => void) => void;
  onFileSaved: (callback: (data: { filePath: string; fileName: string }) => void) => void;
  onMenuNew: (callback: () => void) => void;
  onMenuOpen: (callback: () => void) => void;
  onMenuSave: (callback: () => void) => void;
  onMenuSaveAs: (callback: () => void) => void;
  onMenuExportHtml: (callback: () => void) => void;
  removeAllListeners: (channel: string) => void;
}

const fileAPI: FileAPI = {
  open: () => ipcRenderer.invoke('file:open'),
  save: (filePath, content) => ipcRenderer.invoke('file:save', { filePath, content }),
  saveAs: (content, defaultPath) => ipcRenderer.invoke('file:saveAs', { content, defaultPath }),
  exportHtml: (content, defaultPath) => ipcRenderer.invoke('file:exportHtml', { content, defaultPath }),
  readDropped: (filePath) => ipcRenderer.invoke('file:readDropped', filePath),
  getRecent: () => ipcRenderer.invoke('file:getRecent'),
  setDirty: (isDirty) => ipcRenderer.send('file:setDirty', isDirty),
  setTitle: (fileName) => ipcRenderer.send('file:setTitle', fileName),
  onFileOpened: (callback) => ipcRenderer.on('file:opened', (_, data) => callback(data)),
  onFileSaved: (callback) => ipcRenderer.on('file:saved', (_, data) => callback(data)),
  onMenuNew: (callback) => ipcRenderer.on('menu:new', () => callback()),
  onMenuOpen: (callback) => ipcRenderer.on('menu:open', () => callback()),
  onMenuSave: (callback) => ipcRenderer.on('menu:save', () => callback()),
  onMenuSaveAs: (callback) => ipcRenderer.on('menu:saveAs', () => callback()),
  onMenuExportHtml: (callback) => ipcRenderer.on('menu:exportHtml', () => callback()),
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel),
};

contextBridge.exposeInMainWorld('electronFile', fileAPI);

declare global {
  interface Window {
    electronFile: FileAPI;
  }
}
