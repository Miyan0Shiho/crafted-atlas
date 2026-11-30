# 验证 / Verification

以下记录来自 2026-11-30 的本地仓库、脚本报告和真实浏览器检查。报告未携带提交哈希，不能作为未来版本的永久结论；复查时以仓库当前文件和重新运行的命令为准。

## 实际证据

| 范围 | 证据与结果 | 能说明什么 |
| --- | --- | --- |
| Manifest | 1,100 条记录、1,100 个唯一 id；370 crafted、730 source、37 个 crafted 族、7 个来源库 | 数量与来源结构一致 |
| 静态资源 | \`scripts/thumb-audit.json\`：1,100 张 WebP 全部存在，缺失 0；17 张来源缩略图被低方差规则标记，已人工抽查为极简/深色画面 | 文件与字段完整；低方差标记不是自动审美验收 |
| Crafted 缩略图 | 370 件全部截图；270 件首批 + 100 件增量；4 件 popover 因超时重拍；2 件 noir 在 lazy 内容完成前拍到 loading，已延长等待后重拍 | 截图与转码完成；不等于逐件交互验收 |
| Crafted 预览 QA | \`scripts/qa-report.json\` 中 270/270 通过（最后完整批次） | 390×844 与 1280×800 的 mounted、异常、横向溢出检查 |
| Source 预览 QA | 部分批次 405 passed / 95 failed / 230 未检查；失败含 57 次超时、22 个真实错误、11 个 390px 溢出 | **未完成全量来源验收**；不能声称 730 件全部通过 |
| TypeScript | \`pnpm exec tsc --noEmit\` → exit 0 | 当前类型检查通过 |
| 单元测试 | \`pnpm exec vitest run\` → 4/4 passed | manifest 数量、唯一性、字段、7 库、37 族 × 10 版 |
| E2E | \`pnpm test:e2e\` → 3/3 passed（约 59s） | 首页 canvas、CRAFTED 筛选、搜索、详情、route、sources、390px 四路由无横向溢出 |
| 生产构建 | \`pnpm build\` → exit 0；20,038 个模块；dist/ 约 38 MB | 当前提交可在本机构建；未证明远端 CI/Pages 已运行 |
| 页面截图 | \`docs/evidence/\` 下的 home/atlas/route/specimen/sources/about 桌面与移动截图 | 视觉检查的当前快照，不证明所有状态 |

## 来源 QA 的边界

来源组件来自 7 个库的 730 件重写/重排版本。最后一次全量脚本在并行构建和多个浏览器进程下出现大量等待超时，且只完成了 500 件中的一部分；因此没有把超时计为组件通过。已确认的真实问题包括若干 390px 溢出和组件运行时错误，完整清单在 \`scripts/qa-report.json\`。这些失败没有在本次交付中逐项修复；读者应把来源区视为「可浏览的库 + 已保留署名」，而不是「730 件全部通过验收」。

手作区（370 件）有完整缩略图、270 件完整 QA、100 件截图抽查；它的验收强于来源区。

## 页面与移动

使用本机 Chrome 的 Playwright headless，复用 http://127.0.0.1:4179，检查首页、Atlas、Route、Sources、About 和标本详情。1440×900 与 390×844 下无 pageerror；E2E 的 390px 用例检查了首页、Atlas、Route、Sources 的 document 横向宽度，均未超过视口 1px 以上。

这些检查覆盖渲染、导航、筛选、搜索、详情和基本响应式；不覆盖读屏、焦点恢复、减少动态的逐件行为、真实移动设备、Safari/Firefox、WebGL 故障和 GitHub Pages 子路径在生产环境的行为。

## 未覆盖 / 已知限制

- 730 件来源预览未完成全量 QA；已知 22 个错误、11 个 390px 溢出和若干超时。
- 17 张来源缩略图被低方差规则标记；部分可能是极简/深色画面，需逐件目视。
- 没有帧率、Lighthouse、Core Web Vitals 或跨设备性能基线。球体 280 实例、纹理 916,640 字节、像素比上限 1.75 是实现事实，不是 benchmark。
- 来源缩略图依赖仓库外的 legacy 截图；球体生成依赖 macOS 字体。完整重生成前先核对输入，不要把不可复现的步骤写成已通过。
- CI 配置已写入，但本次未核实远端 CI 或 GitHub Pages 部署结果；以实际运行日志为准。

## 复现

从仓库根目录运行，已有开发服务器时不要重复启动。

\`\`\`sh
pnpm install --frozen-lockfile
pnpm exec tsc --noEmit
pnpm exec vitest run
pnpm build
pnpm test:e2e
\`\`\`

单件预览截图使用 4179 与系统 Chrome：

\`\`\`sh
node scripts/shot-test.mjs 'http://127.0.0.1:4179/craft-preview.html?id=crafted--actions-button--solid--paper&capture=1' /tmp/crafted-button.png
node scripts/shot-page.mjs 'http://127.0.0.1:4179/#/atlas' /tmp/atlas-390.png 390 844
\`\`\`

素材维护：

\`\`\`sh
pnpm thumbs:source      # 来源缩略图，需要 legacy 截图
pnpm thumbs:crafted     # 手作截图 + WebP 转码
pnpm thumbs:audit       # 1,100 张存在性/低方差审计
pnpm orb:atlas          # 280 件球体纹理
pnpm catalog:manifest   # 合并 manifest
\`\`\`
