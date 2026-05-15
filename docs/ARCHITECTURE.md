# SoloMarkdown - 技术架构文档

> **项目名称**: SoloMarkdown - Markdown 展示器与编辑器
> **版本**: 1.0.0
> **创建日期**: 2026-05-15
> **状态**: 待审批

---

## 1. 系统架构

### 1.1 整体架构图

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Electron Application                            │
├─────────────────────────────────────────────────────────────────────────────┤
│  Main Process (Node.js)                                                      │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐              │
│  │   FileService   │  │   MenuService   │  │   WindowService  │              │
│  │  (fs operations)│  │  (app menu)     │  │  (window ctrl)   │              │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘              │
│                              IPC Bridge                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│  Renderer Process (React)                                                    │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         Application Shell                            │   │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐    │   │
│  │  │  Header    │  │  Toolbar   │  │  Sidebar   │  │  Status    │    │   │
│  │  │  (Title)   │  │  (Actions) │  │  (Outline) │  │  (Info)    │    │   │
│  │  └────────────┘  └────────────┘  └────────────┘  └────────────┘    │   │
│  │  ┌─────────────────────────────────────────────────────────────┐   │   │
│  │  │                      Main Content                            │   │   │
│  │  │  ┌─────────────────────┐  ┌─────────────────────┐          │   │   │
│  │  │  │     Editor Panel    │  │    Preview Panel    │          │   │   │
│  │  │  │  ┌───────────────┐  │  │  ┌───────────────┐  │          │   │   │
│  │  │  │  │ Monaco Editor │  │  │  │ Markdown      │  │          │   │   │
│  │  │  │  │   Component   │  │  │  │ Renderer      │  │          │   │   │
│  │  │  │  └───────────────┘  │  │  └───────────────┘  │          │   │   │
│  │  │  └─────────────────────┘  └─────────────────────┘          │   │   │
│  │  └─────────────────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         Zustand Stores                               │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────┐  │   │
│  │  │ EditorStore │  │  FileStore  │  │ ThemeStore  │  │ UIStore   │  │   │
│  │  │ (content)   │  │  (path)     │  │  (theme)    │  │  (layout) │  │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └───────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 技术栈分层

| 层级 | 技术 | 职责 |
|------|------|------|
| **桌面层** | Electron 28.x | 系统集成、文件操作、窗口管理 |
| **应用层** | React 18.x | UI 渲染、组件管理、用户交互 |
| **状态层** | Zustand 4.x | 全局状态管理、数据流控制 |
| **编辑层** | Monaco Editor 0.45+ | 代码编辑、语法高亮、智能提示 |
| **渲染层** | react-markdown + remark | Markdown 解析与渲染 |
| **样式层** | Tailwind CSS 3.x | UI 样式、主题系统 |
| **构建层** | Vite 5.x | 开发构建、HMR、打包优化 |

---

## 2. 目录结构

```
SoloMarkdown/
├── electron/                    # Electron 主进程
│   ├── main.ts                  # 主进程入口
│   ├── preload.ts               # 预加载脚本 (IPC 桥接)
│   ├── services/
│   │   ├── fileService.ts       # 文件操作服务
│   │   ├── menuService.ts       # 菜单管理服务
│   │   └── windowService.ts     # 窗口管理服务
│   └── ipc/
│       └ handlers.ts            # IPC 处理器
│
├── src/                         # React 渲染进程
│   ├── main.tsx                 # React 入口
│   ├── App.tsx                  # 应用根组件
│   │
│   ├── components/              # UI 组件
│   │   ├── layout/
│   │   │   ├── Header.tsx       # 标题栏
│   │   │   ├── Toolbar.tsx      # 工具栏
│   │   │   ├── Sidebar.tsx      # 侧边栏 (大纲)
│   │   │   ├── StatusBar.tsx    # 状态栏
│   │   │   └── MainContent.tsx  # 主内容区
│   │   │
│   │   ├── editor/
│   │   │   ├── EditorPanel.tsx  # 编辑器面板
│   │   │   ├── MonacoEditor.tsx # Monaco 组件封装
│   │   │   └── EditorToolbar.tsx# 编辑器工具栏
│   │   │
│   │   ├── preview/
│   │   │   ├── PreviewPanel.tsx # 预览面板
│   │   │   ├── MarkdownRenderer.tsx # Markdown 渲染器
│   │   │   ├── CodeBlock.tsx    # 代码块组件
│   │   │   ├── MathBlock.tsx    # 数学公式组件
│   │   │   └── MermaidBlock.tsx # 流程图组件
│   │   │
│   │   ├── dialogs/
│   │   │   ├── SaveDialog.tsx   # 保存对话框
│   │   │   ├── ExportDialog.tsx # 导出对话框
│   │   │   └── SettingsDialog.tsx# 设置对话框
│   │   │
│   │   └── common/
│   │   │   ├── Button.tsx       # 按钮
│   │   │   ├── Icon.tsx         # 图标
│   │   │   ├── Modal.tsx        # 模态框
│   │   │   └── Tooltip.tsx      # 提示
│   │   │
│   │   └── ui/                  # shadcn/ui 组件 (可选)
│   │
│   ├── hooks/                   # 自定义 Hooks
│   │   ├── useEditor.ts         # 编辑器 Hook
│   │   ├── useFile.ts           # 文件操作 Hook
│   │   ├── useTheme.ts          # 主题 Hook
│   │   ├── useMarkdown.ts       # Markdown 解析 Hook
│   │   ├── useOutline.ts        # 大纲提取 Hook
│   │   └── useSearch.ts         # 搜索替换 Hook
│   │
│   ├── stores/                  # Zustand 状态管理
│   │   ├── editorStore.ts       # 编辑器状态
│   │   ├── fileStore.ts         # 文件状态
│   │   ├── themeStore.ts        # 主题状态
│   │   ├── uiStore.ts           # UI 状态
│   │   └── settingsStore.ts     # 设置状态
│   │
│   ├── utils/                   # 工具函数
│   │   ├── markdownParser.ts    # Markdown 解析
│   │   ├── fileUtils.ts         # 文件工具
│   │   ├── exportUtils.ts       # 导出工具
│   │   ├── debounce.ts          # 防抖
│   │   └── keyboard.ts          # 快捷键
│   │
│   ├── types/                   # TypeScript 类型
│   │   ├── editor.ts            # 编辑器类型
│   │   ├── file.ts              # 文件类型
│   │   ├── theme.ts             # 主题类型
│   │   └── ipc.ts               # IPC 类型
│   │
│   └── styles/                  # 样式文件
│   │   ├── globals.css          # 全局样式
│   │   ├── themes/
│   │   │   ├── dark.css         # 深色主题
│   │   │   └── light.css        # 浅色主题
│   │   └── editor.css           # 编辑器样式
│   │
│   └── constants/               # 常量定义
│   │   ├── shortcuts.ts         # 快捷键映射
│   │   ├── fileTypes.ts         # 文件类型
│   │   └── themes.ts            # 主题配置
│
├── public/                      # 静态资源
│   ├── index.html               # HTML 入口
│   └── favicon.ico              # 图标
│
├── docs/                        # 文档
│   ├── SPEC.md                  # 需求规格
│   ├── ARCHITECTURE.md          # 架构文档
│   └── PLAN.md                  # 开发计划
│
├── .planning/                   # GSD 规划目录
│   ├── PROJECT.md               # 项目概览
│   ├── ROADMAP.md               # 开发路线图
│   └── phases/                  # 阶段目录
│
├── package.json                 # 项目配置
├── vite.config.ts               # Vite 配置
├── tsconfig.json                # TypeScript 配置
├── tailwind.config.js           # Tailwind 配置
├── electron-builder.json        # Electron 打包配置
└── README.md                    # 项目说明
```

---

## 3. 核心模块设计

### 3.1 编辑器模块 (Monaco Editor)

```typescript
interface EditorState {
  content: string;
  cursorPosition: { line: number; column: number };
  selection: { start: Position; end: Position } | null;
  scrollPosition: { top: number; left: number };
  undoStack: string[];
  redoStack: string[];
  language: 'markdown';
}

interface EditorActions {
  setContent: (content: string) => void;
  insertText: (text: string, position?: Position) => void;
  formatSelection: (format: FormatType) => void;
  undo: () => void;
  redo: () => void;
  scrollTo: (position: Position) => void;
}
```

**关键实现**:
- Monaco Editor Markdown 语言支持
- 自定义语法高亮规则
- 快捷键绑定 (Ctrl+B 粗体, Ctrl+I 斜体等)
- 大文件虚拟滚动优化

### 3.2 预览模块 (Markdown Renderer)

```typescript
interface PreviewConfig {
  plugins: Plugin[];
  components: ComponentMap;
  sanitize: boolean;
}

interface MarkdownPlugins {
  remarkGfm: () => Plugin;       // GFM 支持 (表格、任务列表)
  remarkMath: () => Plugin;      // 数学公式
  remarkMermaid: () => Plugin;   // 流程图
  rehypeKatex: () => Plugin;     // KaTeX 渲染
  rehypePrism: () => Plugin;     // 代码高亮
}
```

**渲染流程**:
```
Markdown Source → remark Parse → remark Transform → rehype Parse → rehype Transform → React Render
```

### 3.3 文件模块 (Electron IPC)

```typescript
interface FileService {
  openFile: (path?: string) => Promise<FileContent>;
  saveFile: (path: string, content: string) => Promise<void>;
  exportFile: (format: 'html' | 'pdf', content: string) => Promise<void>;
  getRecentFiles: () => Promise<string[]>;
  watchFile: (path: string, callback: WatchCallback) => void;
}

interface IPCChannels {
  'file:open': (path?: string) => FileContent;
  'file:save': (path: string, content: string) => void;
  'file:export': (format: string, content: string) => void;
  'file:recent': () => string[];
  'dialog:save': () => string;
  'dialog:open': () => string;
}
```

### 3.4 主题模块

```typescript
interface ThemeState {
  current: 'dark' | 'light';
  editorTheme: 'vs-dark' | 'vs-light';
  previewTheme: 'dark' | 'light';
}

interface ThemeActions {
  toggleTheme: () => void;
  setTheme: (theme: ThemeType) => void;
  applyEditorTheme: (theme: string) => void;
}
```

---

## 4. 数据流设计

### 4.1 状态管理架构

```
┌─────────────────────────────────────────────────────────────┐
│                      Zustand Store                           │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ EditorStore │  │  FileStore  │  │ ThemeStore  │         │
│  │             │  │             │  │             │         │
│  │ content     │  │ filePath    │  │ current     │         │
│  │ cursor      │  │ fileName    │  │ editorTheme │         │
│  │ selection   │  │ isDirty     │  │ previewTheme│         │
│  │ undoStack   │  │ recentFiles │  │             │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                    UIStore                           │   │
│  │  sidebarVisible | outlineData | searchQuery | layout │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
          │
          │ subscribe / getState / setState
          ▼
┌─────────────────────────────────────────────────────────────┐
│                    React Components                          │
│                                                             │
│  EditorPanel  PreviewPanel  Toolbar  Sidebar  StatusBar     │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 IPC 数据流

```
Renderer Process                    Main Process
      │                                  │
      │  ipcRenderer.invoke('file:open') │
      │─────────────────────────────────▶│
      │                                  │ dialog.showOpenDialog()
      │                                  │ fs.readFile()
      │                                  │
      │     { content, path, name }      │
      │◀─────────────────────────────────│
      │                                  │
      │  fileStore.setFile(result)       │
      │                                  │
```

---

## 5. 性能优化策略

### 5.1 编辑器优化

| 策略 | 实现方式 |
|------|----------|
| 大文件支持 | Monaco 虚拟滚动 + 分块加载 |
| 渲染优化 | requestAnimationFrame + 防抖 |
| 内存优化 | 及时清理 undo/redo 历史 |

### 5.2 预览优化

| 策略 | 实现方式 |
|------|----------|
| 渲染延迟 | debounce 100ms |
| 懒加载 | Mermaid/KaTeX 按需加载 |
| Web Worker | 大文档解析放入 Worker |

### 5.3 Electron 优化

| 策略 | 实现方式 |
|------|----------|
| 启动优化 | 预加载关键模块 |
| 内存优化 | 限制渲染进程内存 |
| 打包优化 | ASAR 压缩 + 代码分割 |

---

## 6. 安全设计

### 6.1 IPC 安全

```typescript
const validChannels = [
  'file:open',
  'file:save',
  'file:export',
  'dialog:open',
  'dialog:save',
];

contextBridge.exposeInMainWorld('electron', {
  invoke: (channel: string, ...args: any[]) => {
    if (validChannels.includes(channel)) {
      return ipcRenderer.invoke(channel, ...args);
    }
    throw new Error(`Invalid IPC channel: ${channel}`);
  },
});
```

### 6.2 文件安全

- 仅允许打开 `.md`, `.markdown`, `.txt` 文件
- 文件路径白名单校验
- 导出文件内容过滤敏感信息

---

## 7. 测试策略

### 7.1 测试金字塔

```
         ┌───────────┐
         │   E2E     │  (Playwright)
         │  Tests    │
         ├───────────┤
         │ Integration│  (组件集成测试)
         │   Tests    │
         ├───────────┤
         │   Unit     │  (Vitest)
         │   Tests    │
         └───────────┘
```

### 7.2 测试覆盖

| 模块 | 测试类型 | 覆盖目标 |
|------|----------|----------|
| Stores | Unit | 100% |
| Hooks | Unit | 80% |
| Components | Integration | 60% |
| IPC | E2E | 关键流程 |

---

## 8. 部署架构

### 8.1 开发环境

```
Vite Dev Server (HMR) + Electron
├── Renderer: http://localhost:5173
├── Main Process: electron/main.ts
└── Hot Reload: electron-vite
```

### 8.2 生产构建

```
electron-builder
├── macOS: .dmg / .app
├── Windows: .exe / .nsis
├── Linux: .deb / .rpm / .AppImage
└── Auto Update: electron-updater
```

---

## 9. 审批记录

| 审批项 | 状态 | 审批人 | 日期 | 备注 |
|--------|------|--------|------|------|
| 系统架构 | ⏳ 待审批 | - | - | - |
| 目录结构 | ⏳ 待审批 | - | - | - |
| 模块设计 | ⏳ 待审批 | - | - | - |
| 数据流设计 | ⏳ 待审批 | - | - | - |

---

**文档版本**: v1.0.0
**最后更新**: 2026-05-15