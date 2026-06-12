# 便签 Sticky Notes

一款基于 Electron + TypeScript 的桌面便签应用，支持 Markdown 实时预览，仿 QQ 托盘隐藏设计。

## 功能特性

- **便签管理** — 集中管理所有便签，支持新建/删除/快速打开
- **Markdown 实时预览** — 内置 marked 解析器，支持标题、表格、代码块、颜色等完整语法
- **Monokai 主题** — 6 种便签配色（粉/绿/蓝/橙/黄/紫）
- **窗口置顶** — 便签窗口始终在最前端
- **托盘隐藏** — 关闭窗口即隐藏到系统托盘，双击恢复
- **单例运行** — 防止同时启动多个实例
- **托盘菜单** — 右键托盘可退出程序
- **无边框设计** — 便签与管理界面均为自定义标题栏
- **数据持久化** — 便签以 JSON 存储在用户数据目录

## 快速开始

### 环境要求

- Node.js 18+
- Windows 10/11

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 打包发布

```bash
npm run dist
```

打包完成后可在 `release/StickyNotes.exe` 找到便携版。

## 快捷使用

- 点击管理界面「+ 新建便签」创建新便签
- 点击便签列表打开编辑窗口
- 便签第一行内容会自动作为标题（去除 # 标记）
- 点击「预览」按钮查看 Markdown 渲染效果
- 关闭便签管理窗口即隐藏到托盘
- 右键托盘图标 → 「退出」完全关闭程序

## 项目结构

```
src/
├── main/                  # Electron 主进程（TypeScript）
│   ├── main.ts            # 主进程入口、IPC、托盘
│   ├── window-manager.ts  # 窗口管理
│   └── database.ts        # 便签数据持久化
├── manager/               # 便签管理界面（HTML/CSS/JS）
│   ├── manager.html
│   ├── manager.css
│   └── manager.js
├── note/                  # 便签编辑界面（HTML/CSS/JS）
│   ├── note.html
│   ├── note.css
│   ├── note.js
│   └── marked.min.js      # 本地 Markdown 解析器
└── preload/               # 预加载脚本
    ├── manager-preload.js
    └── note-preload.js
```

## 数据存储位置

便签数据存储在：
- Windows: `%AppData%/sticky-notes/data/notes.json`

## 技术栈

- **Electron** 28.x — 跨平台桌面应用框架
- **TypeScript** 5.x — 主进程类型安全
- **Marked** 11.x — Markdown 解析
- **electron-builder** 26.x — 应用打包

## 开发约定

详见 [DEVNOTES.md](./DEVNOTES.md)。

- 每次修改源码后必须执行 `npm run dist` 重新打包
- 第三方 JS 库应放在项目本地（不要使用 CDN）
- `src/note/marked.min.js` 是本地 marked 库，不能删除

## License

ISC
