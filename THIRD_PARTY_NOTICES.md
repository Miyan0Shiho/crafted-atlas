# 第三方声明 / Third-party notices

本文件按 `src/data/libraries.json` 和当前 manifest 记录七个来源库。数量是本站选入的标本数，不是上游库总量。下表记录仓库的许可证元数据，并非逐文件许可证审计结果。

| 来源 / Library | 标本 / Specimens | 仓库记录的许可证 / Recorded license | 上游 / Upstream |
| --- | ---: | --- | --- |
| React Bits | 212 | MIT + Commons Clause | https://reactbits.dev |
| Cult UI | 122 | MIT | https://www.cult-ui.com |
| SmoothUI | 144 | MIT | https://smoothui.dev |
| Magic UI | 99 | MIT | https://magicui.design |
| Kokonut UI | 69 | MIT | https://kokonutui.com |
| Motion Primitives | 24 | MIT | https://motion-primitives.com |
| Motif | 29 | MIT | https://motif.sweetretry.com |

## React Bits

React Bits 在本仓库中标记为 MIT + Commons Clause。Commons Clause 是附加条件，不能在复制或分发时删掉，也不能将相关组件重新标为本站 MIT。本文件不提供完整条款副本；使用和分发前须取得对应上游版本的实际许可证文本并保留全部通知。

React Bits is recorded here as MIT plus Commons Clause. The project's MIT license does not replace those terms.

## 署名政策 / Attribution policy

来源文件位于 `preview/library/vendor/`，入口和适配文件位于 `preview/library/entries/`、`adapters/` 与 `shared/`。第三方原作及其衍生部分的权利仍归原作者。改写、兼容或重新编排不改变原作归属。

标本记录保留 library、libraryLabel、license 与 sourceUrl，来源页和详情页展示署名。sourceUrl 主要指向库站点，并不保证是逐件原文件的永久链接。分发时保留源文件中的版权与许可说明，补入缺失的准确通知，不以本汇总代替原通知。

Keep original copyright and license notices with redistributed code. Site-level attribution supplements those notices.

## 待补证据 / Documentation gaps

本次未在 preview 或 public 下找到独立命名的 LICENSE 或 NOTICE 文件集合，也未核对每个上游的版本、提交与权利人全文。发布前仍需完成逐文件来源与许可证文本归档。此表不能证明所有依赖、字体、图像或 vendor 文件已完成权利审计。

package.json 和 pnpm-lock.yaml 中的其他依赖仍适用各自许可证；它们不包含在“七个来源库”的统计中。原创部分的许可范围见 [LICENSE](LICENSE)。

## 展示摄影 / Showcase photography

`src/assets/showcase/` 中的四张照片用于手作版本「首屏 / 画廊」与「项目卡」的示例场景，不作为第三方组件库的一部分分发。照片来自 Unsplash，遵循 [Unsplash License](https://unsplash.com/license)。

| 文件 / File | 来源 / Source |
| --- | --- |
| hero-mist.webp | https://images.unsplash.com/photo-1470770841072-f978cf4d019e |
| hero-river.webp | https://images.unsplash.com/photo-1441974231531-c6227db76b6e |
| hero-peak.webp | https://images.unsplash.com/photo-1464822759023-fed622ff2c3b |
| project-river.webp | https://images.unsplash.com/photo-1545893835-abaa50cbe628 |

Unsplash 不要求署名；这里保留来源，方便替换与复查。若将这些示例用于商业发布，请按 Unsplash License 自行复核图片的使用范围。

The four photographs under `src/assets/showcase/` illustrate the crafted hero gallery and project card. They come from Unsplash under the Unsplash License and are not distributed as part of any source library.

## 字体 / Fonts

`src/assets/fonts/` 自托管四份拉丁字形子集，均来自 Google Fonts，遵循 SIL Open Font License 1.1：

- Geist — Vercel / Basement Studio
- Instrument Serif — Rodrigo Fuenzalida
- JetBrains Mono — JetBrains

中文与日文回退到系统宋体与苹方，不随站点分发。
