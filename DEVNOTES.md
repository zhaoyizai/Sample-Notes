# Sticky Notes 开发约定

## 构建与打包

- 每次修改源码后，必须执行 `npm run dist` 重新构建并打包，确保 `release/StickyNotes.exe` 为最新版本
- 不要只执行 `npm run dev`，开发测试后务必打包验证

## 已知教训

1. **dist 过期问题**：TypeScript 编译产物（dist/）不会自动更新。每次修改 `src/main/*.ts` 后必须重新 `tsc` 编译，否则运行的是旧代码
2. **本地资源优先**：不要使用 CDN 引用第三方库（如 marked.js），Electron 窗口可能无法访问网络。应将库文件复制到项目本地引用
3. **copy 脚本覆盖范围**：`npm run copy` 只复制 `src/manager/*`、`src/note/*`、`src/preload/*.js` 到 dist。新增的资源文件（如 marked.min.js）需放在对应目录下才会被复制

## 项目结构

- `src/main/` - 主进程 TypeScript 源码（需 tsc 编译）
- `src/manager/` - 管理界面 HTML/CSS/JS（直接复制到 dist）
- `src/note/` - 便签窗口 HTML/CSS/JS（直接复制到 dist）
- `src/preload/` - 预加载脚本 JS（直接复制到 dist）
- `dist/` - 编译+复制后的运行时文件
- `release/` - 打包输出目录
