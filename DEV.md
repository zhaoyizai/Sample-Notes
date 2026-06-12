# Sticky Notes 开发规范

## 构建与发布

- **每次修改代码后，必须执行 `npm run dist` 打包**，确保 `release/StickyNotes.exe` 是最新版本。
- 开发调试可用 `npm run dev`，但最终交付前必须打包验证。

## 项目结构

- `src/main/` — Electron 主进程（TypeScript，需编译）
- `src/manager/` — 便签管理界面（HTML/CSS/JS，直接复制到 dist）
- `src/note/` — 便签编辑界面（HTML/CSS/JS，直接复制到 dist）
- `src/preload/` — 预加载脚本（JS，直接复制到 dist）
- `dist/` — 编译+复制后的运行目录
- `release/` — 打包输出目录

## 开发教训库

1. **dist 与 src 不同步**：修改 src 后必须重新 build+copy，否则 dist 中运行的是旧代码。TypeScript 文件需要 `tsc` 编译，HTML/CSS/JS 需要 copy 步骤。
2. **CDN 依赖在 Electron 中不可用**：Electron 窗口默认无网络访问，不要用 CDN 引入 JS 库，应将库文件放在本地（如 `src/note/marked.min.js`）。
3. **打包后资源与 dev 模式一致**：`electron-builder` 打包使用的是 `dist/` 目录内容，所以每次修改后必须先 build+copy 再打包。
