# 贡献 / Contributing

先阅读 [README](README.md)、[设计](docs/design.md)、[架构](docs/architecture.md) 和 [手作合同](docs/CRAFTED_CONTRACT.md)。

## 修改手作族

1. 在矩阵与已发布清单中确认范围。未发布族不要直接混入当前目录。
2. 在 `src/crafted/families/<family-id>/` 实现 index.tsx 与 index.module.css，使用 CraftedProps 和 Stage 变量。
3. 让五种行为在结构、操作或运动上成立，保留键盘、触控和减少动态路径。
4. 检查 640×400、1280×800 和 390px 布局，实际操作后记录截图、状态及遗留问题。
5. 运行类型检查和构建。目录变更时更新相关生成文件与文档中的数量。

生成元数据通过脚本维护。不要手工修改生成结果来掩盖缺失实现。不要新增远程图片或字体来补齐手作构图。

## 修改来源预览

保留库名、许可证、原始版权声明及来源链接。共享兼容层变更会影响多个库，需检查相邻来源。保留错误状态，不以占位图或吞掉异常伪装预览成功。React Bits 条目继续保留 Commons Clause 标识，详见 [第三方声明](THIRD_PARTY_NOTICES.md)。

## 验证与提交

按 [验证文档](docs/verification.md) 运行适合本次改动的检查。已有 4179 服务器时复用它。截图和生成脚本会覆盖文件，先检查工作区中的其他改动。

提交说明应写明触发场景、改变后的行为、验证范围和仍未覆盖的情况。不要将 mounted、构建成功或截图存在表述为完整交互验收。文档链接使用仓库相对路径。

Contributions should include the changed behavior, reproducible checks, attribution, and remaining verification gaps. Preserve third-party terms and unrelated work.
