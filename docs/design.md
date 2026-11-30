# 设计 / Design

## 艺术方向

CRAFTED ATLAS 将“仪器 × 标本册”落实为两种阅读方式。深色首页球体提供旋转、定位与选取；暖纸色图鉴、编号、细线和元数据支持对照阅读。蓝色承担信号与操作强调，避免每个来源库把自己的品牌扩散到整站。

## 族、行为与材质

`scripts/family-matrix.mjs` 定义 65 族，每族五种行为与两种材质，共 650 个计划版本。`scripts/shipped-families.mjs` 只发布其中 37 族，共 370 件。生成元数据不等于完成组件。

行为必须改变结构、操作或运动。按钮的 solid、outline、magnetic、hold、split 是合同中的示例。材质由 Stage 注入，不在族组件中按 tone 分支硬编码色值。可用材质包括 paper、signal、noir、glass、oxide、mint、chrome、clay、grid、dither、bloom、tape；每族只选其中两种。

## 字体与颜色

`src/styles/tokens.css` 声明显示字体 Instrument Serif，并提供 Noto Serif SC 与 Songti SC 回退。正文使用 Geist、Inter、PingFang SC 等回退，编号与元数据使用 JetBrains Mono 和系统等宽字体。字体栈声明不保证访客设备实际拥有首选字体。

站点主色是 void `#080807`、paper `#f4efe4`、ink `#12110f`、signal `#1f33ff`。正文、元数据、分隔线分别使用 ink、muted、line。显示标题使用紧字距与较短行高，正文保留更宽松的行距。布局最大宽度为 1680px，页边距使用 clamp。

族内使用 `--c-bg`、`--c-fg`、`--c-muted`、`--c-line`、`--c-surface`、`--c-accent`、字体、圆角与阴影变量。透明色从变量派生。完整规则见 [手作合同](CRAFTED_CONTRACT.md)。

## 动效与输入

全局时长变量为 160ms、320ms、720ms，使用 ease-out 与 spring 曲线。行为依对象决定，不要求所有组件套同一种动画。

`useReducedMotion` 监听系统设置，全局 CSS 缩短动画与过渡。族组件必须据 reduced 停止循环和大幅弹簧运动。可点击对象使用语义控件，保留 focus-visible；触控必须能完成关键操作。合同要求在 640×400、1280×800 和 390px 宽度下成立。这些是设计要求，完整验收范围见 [验证](verification.md)。

## 球体机制

`scripts/build-orb-atlas.py` 从目录按类别和来源抽取 280 件，生成一张纹理及 `src/data/orb.json`。纹理布局为 16 列、25 行，每格 256×160 像素。它是抽样，不是全部 1,100 件的实时渲染。

`Orb.tsx` 使用黄金角分布将平面卡片排在球面，实例化几何共享纹理，通过 UV 选取各缩略图。深色核心遮挡背面。指针拖动改变旋转，悬停提供标题，点击命中的卡片打开标本。减少动态时关闭自动旋转；离屏或文档隐藏时跳过绘制。像素比上限为 1.75，卸载时释放几何、材质、纹理与 renderer。

球体无法替代可搜索目录。WebGL 不可用时仍可通过站点导航进入图鉴。球体的完整键盘等价操作尚未得到验收证据。
