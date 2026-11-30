# CRAFTED ATLAS

**Live:** https://miyan0shiho.github.io/crafted-atlas/  
**Repo:** https://github.com/Miyan0Shiho/crafted-atlas

一个可以旋转、浏览和实际操作的界面行为图鉴。用组件族、行为与材质组织手作版本，并保留来源组件的署名与预览。

An interactive atlas of interface behavior, combining original crafted editions with attributed source adaptations.

![CRAFTED ATLAS — home](docs/evidence/home-1440.webp)

## 当前内容 / Current catalog

以 `src/data/specimens.json` 为准，2026-11-30 核对记录如下。

| 内容 / Content | 数量 / Count |
| --- | ---: |
| 标本 / Specimens | 1,100 |
| 手作版本 / Crafted editions | 370 |
| 来源改写 / Rewritten source specimens | 730 |
| 来源库 / Source libraries | 7 |
| 已发布手作族 / Shipped crafted families | 37 |

设计矩阵是 65 族 × 5 行为 × 2 材质，共 650 个计划版本。当前发布 37 族，另外 28 族仍在规划矩阵中。`REWRITTEN` 是目录中的来源分类，不表示 730 件都已通过完整交互或无障碍验收。以 `src/data/specimens.json` 的 manifest 为唯一事实来源。

The planned matrix contains 650 editions. The shipped catalog contains 370. Source classification does not imply complete behavioral verification.

## 怎么看 / Explore

- **Sphere**：首页将同一目录中的 280 件抽样缩略图排成可拖动球体。点击卡片进入标本。
- **Route**：`/#/route` 按字、质、动、应、构组织十件可操作的学习标本。
- **Atlas**：`/#/atlas` 支持搜索、来源、类别和库筛选，每次增加 48 件卡片。
- **Specimen**：`/#/s/:id` 展示预览、行为、材质、提示词及许可证。
- **Sources / About**：`/#/sources` 和 `/#/about` 说明来源与方法。

Rotate the sphere, follow the ten-study route, or filter the full atlas. Crafted details support behavior and material selection.

![The atlas](docs/evidence/atlas-1440.webp)

## 本地启动 / Quick start

需要 Node.js、pnpm 和浏览器。当前 CI 配置使用 Node.js 22、pnpm 10；package.json 未声明最低 Node.js 版本。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开 http://127.0.0.1:4179 。已有服务器时复用它，端口配置为 strictPort。

```sh
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm preview
```

生产文件输出到 `dist/`，构建预览端口是 4180。`GITHUB_ACTIONS` 环境下资源前缀为 `/crafted-atlas/`，其他环境为 `/`。

Install dependencies, start Vite, then open port 4179. Build output is `dist/`; preview uses port 4180.

## 架构 / Architecture

React 19、TypeScript、Vite、CSS Modules 和 Three.js。站点、来源预览、手作预览有三个 HTML 构建入口。手作组件按族异步加载，来源组件在独立 iframe 文档中运行。球体使用缩略图纹理，不运行数百个组件。

详见 [架构](docs/architecture.md)、[设计](docs/design.md) 和 [手作合同](docs/CRAFTED_CONTRACT.md)。

## 工程实践 / Engineering practice

本仓库将 engineering-practice 的职责对应到可检查的产物；以下不是对技能调用历史或自动化覆盖的认证。

| 方法 | 仓库中的落实 |
| --- | --- |
| repo-bootstrap | package scripts、TypeScript、Vite 多入口与本文提供工程起点。仓库已存在，不需要重新初始化。 |
| constraints | 统一 manifest、`CraftedProps`、Stage 材质变量、已发布族清单和手作合同约束实现。合同中的每条要求尚非自动检查。 |
| verification | 类型检查、构建、浏览器截图与预览 QA，范围见验证文档。 |
| maintenance | 选择、生成 manifest、截图、转码、球体纹理脚本提供维护步骤；运行前核对依赖和输出范围。 |

[贡献指南](CONTRIBUTING.md) 说明变更路径。[验证记录](docs/verification.md) 区分实际证据和未覆盖项。

## 性能证据 / Performance evidence

当前球体为 280 个实例，共享一张 916,640 字节的 WebP 纹理。渲染像素比限制为 1.75；离屏或文档隐藏时跳过渲染。图鉴从 48 张卡片开始，图片使用延迟加载；路线中的演示接近视口时才加载。

这些是实现与文件检查结果。仓库没有可用于声明全设备帧率、Lighthouse 分数、Core Web Vitals 或性能提升百分比的测量证据。

These are implementation facts, not benchmark results. No cross-device performance score is claimed.

## 已知边界 / Known limits

- 38 个计划族未进入公开目录。
- 来源预览 QA 有大量失败，尚未通过验收，详见验证文档。
- iframe 提供文档与样式隔离，当前没有 sandbox，不是安全隔离边界。
- 来源缩略图脚本依赖仓库外旧目录；球体生成脚本使用 macOS 系统字体路径。
- 部分 package scripts 指向缺失文件，不能据脚本名称推断检查已完成。已有 manifest 单测、Atlas e2e 与 GitHub Actions 配置，本次未核实它们的运行结果。
- 全量键盘、读屏、减少动态、跨浏览器和真实移动设备验收仍需补充。

## 许可证与致谢 / License and credits

原创站点代码与原创手作版本采用 [MIT](LICENSE)。第三方代码保留原许可证，不能统一改为本站 MIT。七个来源库及 React Bits 的 Commons Clause 见 [第三方声明](THIRD_PARTY_NOTICES.md)。感谢 React、Vite、Three.js、Motion 及 package.json 中各依赖的维护者。界面设计方法在 About 页标注 crafted-design，工程方法标注 engineering-practice。

Original code is MIT licensed. Third-party code retains its own terms and attribution.
