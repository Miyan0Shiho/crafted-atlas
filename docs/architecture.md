# 架构 / Architecture

## 数据流

`preview/library/archive.json` 提供来源候选。`scripts/select-source.mjs` 按七库配额选择有 verified 与 thumb 标记的条目，写入 `src/data/source-selection.json`。这些继承标记不等于当前代码重新通过验证。

`scripts/family-matrix.mjs` 与 `scripts/shipped-families.mjs` 提供设计矩阵和发布子集。`scripts/gen-families.mjs` 生成族元数据及手作目录。`scripts/build-manifest.mjs` 合并 `crafted-catalog.json` 与 `source-selection.json`，添加来源、类别、搜索字段、缩略图、预览地址和许可证，并给记录编号。

站点通过 src/lib/specimens.ts 读取 src/data/specimens.json。页头、页脚和“关于”页只需要计数与库信息，改读轻量的 src/lib/meta.ts（src/data/meta.json），避免为 1.5MB 的完整记录付出每个页面的加载成本。图鉴、详情及路线据记录定位内容；球体元数据和纹理由该目录抽样生成。修改目录后需重新生成球体，球体文件本身不是实时查询结果。

页面组件通过 React.lazy 按路由拆分。Home 与 Atlas 在需要时加载完整记录，About 等页面只加载 meta 与共享外壳。

## 来源预览

`preview.html` 加载 `preview/main.tsx`。入口通过 `import.meta.glob` 找到 `preview/library/entries/*.tsx`，按 id 动态导入，并使用共享 fixtures 和按库 adapter 配置演示。ThemeProvider、错误边界与 `window.__PREVIEW_STATUS__` 提供主题及运行状态。预览通过同源 postMessage 报告 ready 或 error，并接受暂停与重播消息。

来源预览放在 iframe，CSS 与 DOM 不进入站点文档。当前 iframe 没有 sandbox，且与站点同源，因此不能把它当作不可信代码的安全容器。

Vite 的 registry-imports 插件映射来源 `@/` 导入、共享 UI、Next.js 兼容文件和特殊依赖。`cobe` 在 Cult UI 中映射到 cobe-modern。React、React DOM、Motion 和 Three.js 做依赖去重。

## 手作运行时

`src/crafted/registry.ts` 使用 glob 按族异步加载。组件接受 `CraftedProps` 的 variant、tone、reduced、seed。Stage 负责材质变量、背景、标尺和标签。详情页切换行为与材质时重新挂载组件。`DemoStage` 使用 IntersectionObserver，在距离视口 420px 时启用演示。

craft-preview.html 加载 src/craft-preview.tsx，解析 crafted id 并提供 capture 模式。embed=1 且 fit=page 时，页面在固定的 640×400 设计画布上渲染，再按 iframe 尺寸缩放；控件类作品不启用 fit=page，保留原生响应式布局。iframe 在 preview-ready 消息或兜底计时到达前保持透明，卡片先显示静态缩略图，避免空白纸面闪烁。详情页仍以完整响应式尺寸运行组件。

## 缩略图管线

- `build-crafted-thumbs.mjs` 在本地 4179 端口以 640×400 截图，四个 worker，输出 PNG 与失败报告。
- `convert-crafted-thumbs.py` 使用 Pillow 检查低图像方差，转换 WebP，quality=82、method=6，并删除输入 PNG。检查低方差不能证明交互正确。
- `build-source-thumbs.py` 从相邻 `_legacy/crafted-atlas-legacy-2026-11-30/dist/library/shots` 读取旧 PNG，转换来源 WebP。仓库单独克隆不具备这些输入。
- `build-orb-atlas.py` 生成 `public/orb-atlas.webp` 与 `src/data/orb.json`。脚本依赖 Pillow 及硬编码的 macOS 字体路径。

以上脚本会写入生成文件。先核对输入及变更范围，再执行。

代表作品的缩略图在更新场景后会单独重拍；球体纹理随缩略图更新重新生成。

## 构建入口

| HTML | 用途 |
| --- | --- |
| index.html | React HashRouter 站点 |
| preview.html | 来源组件预览 |
| craft-preview.html | 手作预览与截图 |

Vite 输出 `dist/`，复制 public 资源。开发端口 4179、strictPort=true；preview 命令使用 4180。GitHub Actions 环境 base 为 `/crafted-atlas/`，其他环境为 `/`。发布前应检查以 `/` 开头的目录预览和资源 URL 在目标子路径中的行为，不能仅凭 base 配置声称部署通过。

字体放在 src/assets/fonts，由 tokens.css 以 @font-face 引入；展示摄影放在 src/assets/showcase，由族组件 import，构建时带哈希并服从 base。chunkSizeWarningLimit: 1600 只改变警告阈值，不构成性能预算或测量结果。实际检查及复现命令见 [验证](verification.md)。

## 连续浏览

ScrollManager 在滚动时按 location.key 记录 sessionStorage，POP 返回时恢复；PUSH 时回到顶部。语言由 I18nProvider 存在 localStorage，Header、Footer、各页面和 Orb 共用。路由切换由 Suspense + route-enter 提供加载和淡入；支持时 Link 使用 View Transition，详情 Stage 与卡片媒体共享同一视图名。