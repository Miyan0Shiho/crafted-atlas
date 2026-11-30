import familyMeta from '../data/family-meta.json';
import type { Lang } from './i18n';
import type { Specimen } from './types';

const FAMILIES = familyMeta as Array<{
  id: string;
  title: string;
  en: string;
  category: string;
  categoryTitle: string;
  description: string;
  behaviors: { key: string; label: string; en?: string }[];
  materials: { key: string; label: string; en: string; note: string }[];
}>;

const CATEGORY_EN: Record<string, string> = {
  actions: 'Actions',
  inputs: 'Inputs',
  navigation: 'Navigation',
  overlays: 'Overlays',
  feedback: 'Feedback',
  data: 'Data',
  cards: 'Cards',
  sections: 'Sections',
  ai: 'AI',
  type: 'Type',
  motion: 'Motion',
  surface: 'Surface',
  instruments: 'Instruments',
};

const CATEGORY_USE_ZH: Record<string, string> = {
  actions: '适合表单末尾、工具栏和空状态，让下一步动作一眼可见。',
  inputs: '适合注册、搜索和设置表单，填写时能立刻得到反馈。',
  navigation: '适合页头、侧栏和层级较深的页面，让人始终知道自己在哪。',
  overlays: '适合确认、快速编辑和需要暂时打断的任务，关闭路径要清楚。',
  feedback: '适合上传、提交和等待过程，让系统状态不再靠猜。',
  data: '适合仪表盘和报告，把数字、趋势和结论放在同一个视线里。',
  cards: '适合作品集、商品列表和内容摘要，让封面与关键信息一起出现。',
  sections: '适合落地页和产品介绍，用完整场景说明价值，而不是只摆一个控件。',
  ai: '适合对话、生成和审批流程，把上下文、状态和下一步放在一起。',
  type: '适合标题、引言和品牌页面，用字形本身建立语气。',
  motion: '适合状态切换和内容重排，让变化有方向、有落点。',
  surface: '适合背景与氛围层，承担光、材质和空间感，不抢正文。',
  instruments: '适合专业工具与精密设置，用物理感表达参数变化。',
};

const CATEGORY_USE_EN: Record<string, string> = {
  actions: 'form footers, toolbars and empty states, where the next action should be obvious.',
  inputs: 'sign-up, search and settings forms that need immediate feedback.',
  navigation: 'headers, sidebars and deep pages, so people always know where they are.',
  overlays: 'confirmations, quick edits and tasks that deserve a temporary interruption.',
  feedback: 'uploads, submissions and waiting states, so the system never has to be guessed.',
  data: 'dashboards and reports that put numbers, trends and conclusions in one view.',
  cards: 'portfolios, catalogues and summaries where the cover and key facts arrive together.',
  sections: 'landing pages that need a complete scene, not a control floating on white.',
  ai: 'chat, generation and approval flows that keep context, state and next steps together.',
  type: 'headlines, intros and brand pages where the letterform carries the tone.',
  motion: 'state changes and reordering, so movement has direction and a landing point.',
  surface: 'atmosphere and backgrounds that carry light and material without competing with text.',
  instruments: 'professional tools and precise settings that should feel physical.',
};

const BEHAVIOR_EN: Record<string, string> = {
  solid: 'Solid',
  outline: 'Outline',
  magnetic: 'Magnetic',
  hold: 'Press and hold',
  split: 'Split',
  circular: 'Circular',
  morph: 'Morph',
  toolbar: 'Toolbar',
  switch: 'Switch',
  check: 'Check',
  segmented: 'Segmented',
  flip: 'Flip',
  plain: 'Plain',
  image: 'Image',
  stack: 'Stack',
  hover: 'Hover',
  editorial: 'Editorial',
  hero: 'Hero',
  chart: 'Chart',
  delta: 'Delta',
  number: 'Number',
  ring: 'Ring',
  bento: 'Bento',
  list: 'List',
  cards: 'Cards',
  compare: 'Compare',
  steps: 'Steps',
  gallery: 'Gallery',
  minimal: 'Minimal',
  orb: 'Orb',
  type: 'Type',
  weight: 'Weight',
  optical: 'Optical',
  slant: 'Slant',
  width: 'Width',
  scroll: 'Scroll',
  pointer: 'Pointer',
  wave: 'Wave',
  scramble: 'Scramble',
  underline: 'Underline',
  pill: 'Pill',
  preview: 'Preview',
  vertical: 'Vertical',
  magnify: 'Magnify',
  icons: 'Icons',
  labels: 'Labels',
  mobile: 'Mobile',
  center: 'Center',
  drawer: 'Drawer',
  sheet: 'Sheet',
  fullscreen: 'Fullscreen',
  inline: 'Inline',
  menu: 'Menu',
  form: 'Form',
  palette: 'Palette',
  ai: 'AI',
  nested: 'Nested',
  spotlight: 'Spotlight',
  banner: 'Banner',
  progress: 'Progress',
  undo: 'Undo',
  command: 'Command',
  dialog: 'Dialog',
  popover: 'Popover',
  toast: 'Toast',
  tabs: 'Tabs',
  dock: 'Dock',
  breadcrumb: 'Breadcrumb',
  pagination: 'Pagination',
  sidebar: 'Sidebar',
  carousel: 'Carousel',
  reorder: 'Reorder',
  drag: 'Drag',
  spring: 'Spring',
  physics: 'Physics',
  crossfade: 'Crossfade',
  keyboard: 'Keyboard',
  snap: 'Snap',
  autoplay: 'Autoplay',
  peek: 'Peek',
  track: 'Track',
  range: 'Range',
  ruler: 'Ruler',
  stepped: 'Stepped',
  elastic: 'Elastic',
  composer: 'Composer',
  search: 'Search',
  select: 'Select',
  chips: 'Chips',
  combobox: 'Combobox',
  listbox: 'Listbox',
  tree: 'Tree',
  quick: 'Quick',
  recent: 'Recent',
  expand: 'Expand',
  filter: 'Filter',
  validation: 'Validation',
  floating: 'Floating',
  boxed: 'Boxed',
  glow: 'Glow',
  beam: 'Beam',
  lens: 'Lens',
  blur: 'Blur',
  card: 'Card',
  panel: 'Panel',
  button: 'Button',
  aurora: 'Aurora',
  mesh: 'Mesh',
  grain: 'Grain',
  noise: 'Noise',
  ribbon: 'Ribbon',
  dither: 'Dither',
  threshold: 'Threshold',
  animate: 'Animate',
  orbit: 'Orbit',
  dial: 'Dial',
  gesture: 'Gesture',
  wheel: 'Wheel',
  gauge: 'Gauge',
  slider: 'Slider',
  control: 'Control',
  switchboard: 'Switchboard',
  meter: 'Meter',
  sparkline: 'Sparkline',
  band: 'Band',
  area: 'Area',
  line: 'Line',
  dots: 'Dots',
  bars: 'Bars',
  count: 'Count',
  marquee: 'Marquee',
  kinetic: 'Kinetic',
  variable: 'Variable',
  highlight: 'Highlight',
  counter: 'Counter',
  reveal: 'Reveal',
  accordion: 'Accordion',
  deck: 'Deck',
  stagger: 'Stagger',
};

const BEHAVIOR_NOTE_ZH: Record<string, string> = {
  solid: '实心按钮把动作的重量放在色块里，按下时只有一次短促的下沉。',
  outline: '描边按钮把重量交给边框，悬停时线变实、文字变亮。',
  magnetic: '指针靠近时按钮会轻轻偏移，像被吸过去，离开后回弹。',
  hold: '按住后进度沿边缘走完才触发，避免误触不可逆的动作。',
  split: '按下之后按钮从中间分开，露出一个次级动作。',
  switch: '开关用一段位移表达状态，没有颜色闪烁。',
  check: '勾选时方框收拢成一个对勾，反馈短而明确。',
  segmented: '分段控件把选择压进一条轨道，指示块平滑滑动。',
  flip: '翻转发生在三维里，正反两面承担不同信息。',
  plain: '没有装饰，命中区比图形大一圈，靠近时才显出边界。',
  circular: '圆形把动作收进一个点，悬停时展开标签。',
  morph: '图标在两种含义之间变形，而不是替换。',
  toolbar: '一排工具共享一条底线，选中项单独抬起。',
  editorial: '编号、标题、图像和状态按杂志的阅读顺序排好。',
  gallery: '主图与缩略图互相让位，切换时保留焦点。',
  minimal: '页面只留下标题和一句说明，其余收进一个入口。',
  orb: '一颗可拖动的球承载整个目录，靠近时卡片才变得清楚。',
  bento: '大小不一的方格让重要能力占更大的面积。',
  cards: '每张卡用一个动作回答一个问题，卡片之间留出呼吸。',
  compare: '两列并排，把差异放在同一行里比较。',
  steps: '步骤按顺序展开，当前一步更亮，后面的步骤保持可见。',
  weight: '字重随滚动连续变化，像呼吸一样从轻到重再回来。',
  pointer: '文字对指针产生引力，靠近时偏移，离开后归位。',
  wave: '单个字符沿一条波线起落，整体仍保持可读。',
  scramble: '字符先乱码再逐位锁定，制造一段短暂的解码过程。',
  lens: '一枚镜片越过文字，折射和放大同时发生。',
  drag: '拖动一行，其余行让位，松手后按弹簧落位。',
  snap: '滚动在卡片边缘吸附，停下来的位置总是完整的。',
  underline: '下划线跟着选中项移动，内容在同一块区域里切换。',
  magnify: '图标在指针靠近时放大，离开后回到原尺寸。',
  center: '对话框从中心出现，背景退后一层，退出路径始终可见。',
  command: '一个输入框同时承担搜索和执行，结果按相关性排序。',
};

const BEHAVIOR_NOTE_EN: Record<string, string> = {
  solid: 'The filled button carries its weight in the block; pressing sinks it for one short beat.',
  outline: 'The outline carries the weight; on hover the line tightens and the label brightens.',
  magnetic: 'The button drifts toward the pointer like it is being pulled, then springs back.',
  hold: 'A progress edge completes before the irreversible action fires, so it cannot be triggered by accident.',
  split: 'Pressing splits the button open to reveal one secondary action.',
  switch: 'A short travel expresses the state; no colour flash is needed.',
  check: 'The box collapses into a tick, keeping the feedback brief and exact.',
  segmented: 'A single track holds the choice, and the indicator slides between positions.',
  flip: 'The flip happens in three dimensions, with each face carrying different information.',
  plain: 'No decoration: the hit area is larger than the glyph, and the edge appears only on approach.',
  morph: 'The icon changes shape between two meanings instead of being swapped.',
  editorial: 'Number, title, image and status follow a magazine reading order.',
  gallery: 'The lead image and thumbnails yield to each other while focus stays put.',
  minimal: 'Only the headline and one line remain; everything else lives behind one entrance.',
  orb: 'A draggable sphere holds the whole catalogue; cards become legible only as you approach.',
  bento: 'Uneven cells give the important capability the larger share of the page.',
  weight: 'Weight changes continuously with scroll, breathing from light to heavy and back.',
  pointer: 'Letters are pulled toward the pointer, then return when it leaves.',
  scramble: 'Characters start as noise and lock into place one by one, decoding in front of you.',
  lens: 'A lens crosses the text and refracts while it magnifies.',
  drag: 'One row moves and the others make room; on release everything springs into place.',
  snap: 'Scrolling snaps to card edges, so it always stops on a complete card.',
  underline: 'The underline follows the active item while the content changes in one shared area.',
  magnify: 'Icons grow as the pointer approaches and return when it leaves.',
  center: 'The dialog arrives at the centre, the page steps back, and the exit stays visible.',
  command: 'One field searches and executes at once, ordering results by relevance.',
};

const FAMILY_EN_DESCRIPTION: Record<string, string> = {
  'actions-button': 'Every action starts here: weight, touch, and the feedback after a press.',
  'inputs-text-field': 'The space before typing, the focus boundary, and how errors speak.',
  'inputs-search-field': 'Starts with one line, then opens into filters, suggestions and recent searches.',
  'inputs-slider': 'The feel of a continuous value: track, snap, ticks and where it lands.',
  'inputs-select': 'Choosing one from a set; the act of choosing should be visible.',
  'inputs-composer': 'An input that grows: text, files, mentions and send.',
  'navigation-tabs': 'Different views of the same content without losing your place.',
  'navigation-sidebar': 'Collapsed without losing context; expanded without covering content.',
  'navigation-dock': 'A row of entrances at the edge, growing only as you approach.',
  'navigation-pagination': 'Where you are in a long read: page, progress and the edge of infinity.',
  'navigation-breadcrumb': 'Shows where you came from and how to go back.',
  'overlays-dialog': 'Before interrupting, explain why the interruption is worth it.',
  'overlays-popover': 'A small surface attached to its trigger that never covers what it explains.',
  'overlays-toast': 'A brief confirmation or undo, with a place to arrive and leave from.',
  'overlays-command': 'Summon every action in the product from the keyboard.',
  'feedback-progress': 'Gives waiting a shape: determinate, indeterminate, segmented and stepped.',
  'feedback-skeleton': 'The content is not here yet, but its structure can be.',
  'feedback-spinner': 'Spin, breathe, orbit: loading can have a character.',
  'feedback-status': 'Online, offline, working, failed: state readable at a glance.',
  'feedback-meter': 'Puts a value into a readable scale instead of an isolated bar.',
  'data-sparkline': 'A trend in one line of height, readable before explanation.',
  'cards-project-card': 'A project cover, identity and next action.',
  'cards-metric-card': 'How a number stays hierarchical once it enters a card.',
  'sections-hero': 'The first screen answers one question: is this worth continuing?',
  'sections-feature-grid': 'Capabilities broken into scannable blocks instead of a long paragraph.',
  'ai-prompt-bar': 'A sentence starts a conversation: attachments, context and send.',
  'ai-message': 'User and assistant messages keep distinct identities on one timeline.',
  'ai-tool-call': 'A tool call opened into a readable process, not a black box.',
  'ai-approval': 'Allow, reject or modify: the choice must be clear enough.',
  'type-kinetic-text': 'Type is not only read; it can be pushed, split and reassembled.',
  'type-variable-type': 'Weight, width and slant become continuous interaction variables.',
  'motion-reorder-list': 'Drag, insert and land; order changes must be traceable.',
  'motion-carousel': 'The rhythm of horizontal movement: how much peeks, where it snaps.',
  'surface-aurora': 'Slow bands of light, cold colours yielding to each other in the dark.',
  'surface-dither': 'Continuous tone and image expressed with a limited field of dots.',
  'surface-glass': 'Refraction, blur and edge light; transparency with thickness.',
  'instruments-radial-picker': 'A fan of choices from one point, reachable by gesture and keyboard.',
};

const MATERIAL_NOTE_ZH: Record<string, string> = {
  paper: '暖纸底、墨色字和细线，像一页被压平的纸；光在表面几乎不反射。',
  signal: '群青底、骨白字，只有一个信号色；面积越大，重量越强。',
  noir: '近黑底、骨白字，边缘只留一根发丝线；适合把注意力留给局部发光。',
  glass: '半透明表面、模糊与边缘光，透明也有厚度。',
  grid: '纸底与细网格，尺寸和对齐感来自背景。',
  dither: '有限黑白点组成的连续灰度，近看是点，远看是面。',
  bloom: '暗底上的光晕与冷暖过渡，适合让光承担构图。',
  chrome: '高反射金属与扫光，表面会随角度改变明暗。',
};

const MATERIAL_NOTE_EN: Record<string, string> = {
  paper: 'Warm paper, ink type and hairlines; a flat sheet that barely reflects.',
  signal: 'A signal-blue ground with bone-white type; the larger the area, the heavier it feels.',
  noir: 'Near-black ground with a hairline edge, leaving attention for one glow.',
  glass: 'A translucent surface with blur and edge light; transparency with thickness.',
  grid: 'Paper with a fine grid, where structure comes from the background.',
  dither: 'Continuous tone built from a limited black-and-white dot field.',
  bloom: 'A glow on a dark ground, letting light carry the composition.',
  chrome: 'Reflective metal and a travelling highlight; the surface changes with angle.',
};

export type WorkDetails = {
  behaviorNote: string;
  materialNote: string;
  implementation: string;
};

export function workDetails(specimen: Specimen, lang: Lang): WorkDetails {
  const family = FAMILIES.find((item) => item.id === specimen.family);
  if (specimen.origin === 'source') {
    return {
      behaviorNote: lang === 'zh'
        ? '这件来源作品保留原有交互结构与命名；被重排的是颜色、字体、间距，以及键盘和窄屏路径。'
        : 'This source work keeps its original interaction and naming; colour, type, spacing, keyboard and narrow-screen paths were re-set here.',
      materialNote: lang === 'zh'
        ? '来源库 ' + specimen.libraryLabel + '，许可证 ' + specimen.license + '。'
        : 'Source library ' + specimen.libraryLabel + ', license ' + specimen.license + '.',
      implementation: lang === 'zh'
        ? '来源组件在隔离 iframe 中运行，样式和全局状态不会污染本站。'
        : 'The source component runs in an isolated iframe; its styles and global state do not leak into the site.',
    };
  }
  const behavior = lang === 'zh'
    ? (BEHAVIOR_NOTE_ZH[specimen.variety] || family?.description || '这一版通过结构与反馈表达自己的行为。')
    : (BEHAVIOR_NOTE_EN[specimen.variety] || FAMILY_EN_DESCRIPTION[specimen.family] || 'This edition expresses its behaviour through structure and feedback.');
  const material = lang === 'zh'
    ? (MATERIAL_NOTE_ZH[specimen.material] || family?.materials.find((item) => item.key === specimen.material)?.note || '材质由 Stage 注入。')
    : (MATERIAL_NOTE_EN[specimen.material] || 'Material is injected by the Stage.');
  const implementation = lang === 'zh'
    ? '切换行为或材质会重新挂载组件，状态不会互相污染；源码在同族的 GitHub 目录下。'
    : 'Switching behaviour or material remounts the component without shared state; source lives in the family folder on GitHub.';
  return { behaviorNote: behavior, materialNote: material, implementation };
}

const CURATED: Record<string, { zh: string; en: string }> = {
  'crafted--sections-hero--gallery--paper': {
    zh: '一页以图像为主的首屏：左边是标题和一句说明，右边是作品画廊，滚动时前后景会错位。适合摄影、建筑和作品集首页。',
    en: 'An image-led hero: headline and one line on the left, a gallery on the right, and a slight parallax as you scroll. Built for photography, architecture and portfolio homepages.',
  },
  'crafted--sections-feature-grid--bento--grid': {
    zh: '用大小不一的方格讲清四件能力，数字、说明和示意图各占其位。适合 SaaS 产品首页的能力区。',
    en: 'Four capabilities told through uneven cells, with numbers, copy and diagrams each given the right size. Made for a SaaS feature section.',
  },
  'crafted--cards-project-card--editorial--paper': {
    zh: '像杂志跨页的项目卡：编号、标题、图像和状态按阅读顺序排好，打开之前就知道项目是什么。',
    en: 'A project card laid out like a magazine spread: number, title, image and status in reading order, so the project is clear before you open it.',
  },
  'kokonut--bento-grid': {
    zh: '一屏收入、活跃用户、活动和笔记四块仪表，数字与趋势在同一视线里。适合数据分析产品首页。',
    en: 'Revenue, active users, activity and notes share one dashboard view, putting numbers and trends in a single glance. Built for an analytics product.',
  },
  'crafted--cards-metric-card--hero--paper': {
    zh: '一张把季度数字当作封面的指标卡：大号数字、增量和一句解释，先给结论再给依据。',
    en: 'A metric card that treats the quarterly number as its cover: large figure, delta and one explanatory line. Conclusion first, evidence after.',
  },
  'crafted--sections-hero--orb--paper': {
    zh: '一颗缓慢自转的球体作为首屏主视觉，周围是项目节点与年份。适合需要展示时间线或作品密度的首页。',
    en: 'A slowly turning sphere anchors the hero, with project nodes and years around it. For homepages that need to show a timeline or the density of a body of work.',
  },
  'crafted--type-variable-type--weight--paper': {
    zh: '滚动页面时，标题字重会随阅读速度变重或变轻，像一次呼吸。适合长文开头的引言。',
    en: 'As the page scrolls, headline weight follows reading speed, swelling and settling like a breath. Suited to the opening of a long essay.',
  },
  'crafted--type-kinetic-text--pointer--paper': {
    zh: '文字会被附近的指针轻轻吸过去，离开后回弹。适合首屏标语，给静态排版一点空气感。',
    en: 'Letters lean toward a nearby pointer and spring back when it leaves. Good for a hero line that needs air without a video.',
  },
  'crafted--surface-glass--lens--noir': {
    zh: '拖一枚磨砂镜片越过文字，被压住的区域会放大并折射。适合产品截图、地图和图像导览。',
    en: 'Drag a frosted lens across the text and the area beneath it magnifies and refracts. For product shots, maps and image tours.',
  },
  'crafted--motion-reorder-list--drag--paper': {
    zh: '拖动一行，其余行让位；松手后按弹簧落位。适合任务清单、播放列表和优先级排序。',
    en: 'Drag a row and the others make room; release and everything springs into place. For task lists, playlists and priority ordering.',
  },
  'crafted--navigation-tabs--underline--paper': {
    zh: '切换标签时，下划线与内容一起移动，焦点留在原处。适合设置页、作品分类和任何多视图面板。',
    en: 'The underline travels with the content while focus stays put. For settings, portfolio categories and any multi-view panel.',
  },
  'crafted--navigation-dock--magnification--chrome': {
    zh: '屏幕边缘的图标在指针靠近时放大，离开后恢复。适合工具入口和图片浏览。',
    en: 'Icons at the edge grow as the pointer approaches and settle back when it leaves. For tool docks and image browsing.',
  },
  'crafted--cards-project-card--image--paper': {
    zh: '封面先说话的项目卡：一张图、一个编号、一行状态，悬停时才展开下一步。适合创意工作室的项目索引。',
    en: 'A cover-first project card: one image, one number, one status line, with the next step appearing on hover. For a studio project index.',
  },
  'crafted--ai-prompt-bar--plain--noir': {
    zh: '附件、模型和长度收进一条输入框，发送前就能确认。适合 AI 产品的主入口。',
    en: 'Attachments, model and length live in one prompt bar that can be checked before sending. The main entrance for an AI product.',
  },
  'crafted--overlays-dialog--center--noir': {
    zh: '对话框只用于必须现在决定的事，说明原因和退出方式。适合删除确认与权限请求。',
    en: 'The dialog is reserved for decisions that must happen now, with the reason and the way out always visible. For delete confirmations and permission requests.',
  },
  'crafted--surface-aurora--pointer--bloom': {
    zh: '缓慢流动的冷色光带，跟随指针偏转。适合首屏背景，光在暗处让位给正文。',
    en: 'Slow cold light bands drift with the pointer. A hero background that yields to the text instead of competing with it.',
  },
  'crafted--sections-hero--split--paper': {
    zh: '左边一句慢下来的话，右边一张深色图像，两种速度在同一屏里平衡。适合强调品牌语气的首页。',
    en: 'A quiet sentence on the left, a dark image on the right; two speeds balanced in one screen. For a brand-led homepage.',
  },
  'cult-ui--marketing-hero-analytics': {
    zh: '把增长曲线直接放进首屏：一句话主张、两枚按钮、一张实时图表。适合开发者工具和数据分析产品。',
    en: 'A growth chart sits inside the hero: one claim, two buttons, one live graph. Built for developer tools and analytics products.',
  },
};

const CURATED_MORE: Record<string, { zh: string; en: string }> = {
  'smoothui--unlock-face-id': {
    zh: '一开始只给一个扫描框；识别成功时，对勾和头像从线条里长出来。适合登录、身份验证与设备解锁。',
    en: 'First only a scan frame; on success the tick and face grow out of the lines. For sign-in, identity checks and device unlock.',
  },
  'kokonut--v0-button': {
    zh: '一颗带光泽的黑色按钮，悬停时高光扫过，按下时整体收紧。适合 AI 产品的主操作。',
    en: 'A glossy black button; light sweeps across on hover and the whole control tightens on press. For a primary AI action.',
  },
  'reactbits--magic-bento': {
    zh: '四块大小不一的仪表拼成一屏运营面板，收入、用户、发布和存储在同一视线里。适合 SaaS 的仪表盘首页。',
    en: 'Four uneven dashboard cells bring revenue, users, releases and storage into one view. Built for a SaaS dashboard homepage.',
  },
  'reactbits--card-swap': {
    zh: '一叠带封面的卡片，点击或甩动会把最前面一张送到底部。适合作品集、歌单和内容发现。',
    en: 'A stack of cover cards; a click or flick sends the front one to the back. For portfolios, playlists and content discovery.',
  },
  'reactbits--dither-veil': {
    zh: '一张单色抖动照片，光标经过处烧出真实颜色，再逐格织回。适合摄影封面和艺术指导页面。',
    en: 'A one-bit dithered photograph burns into colour under the cursor, then weaves itself back. For photography covers and art direction.',
  },
  'reactbits--halftone-reveal': {
    zh: '半调网点铺满图片，光标附近网点胀成真实照片。适合影像作品和品牌视觉。',
    en: 'Halftone dots cover the image; near the cursor they swell into the real photograph. For photographic work and brand visuals.',
  },
  'reactbits--pixel-card': {
    zh: '卡片悬停时从光标处填满闪动像素，像一张正在显影的底片。适合作品卡和商品卡。',
    en: 'On hover, flickering pixels fill the card from the cursor outward like an image developing. For portfolio and product cards.',
  },
  'cult-ui--hero-dithering': {
    zh: '左右分栏的首屏，右侧用抖动色块承担视觉，标题和两枚按钮留在左侧。适合 AI 工具和开发者产品。',
    en: 'A split hero with dithered colour on the right, headline and two buttons on the left. For AI tools and developer products.',
  },
  'cult-ui--marketing-feature-code': {
    zh: '把安全策略讲成一张代码卡片：左侧说明、右侧规则，证据就在同一屏。适合 B2B 安全产品。',
    en: 'A security policy told as a code card: explanation on the left, rules on the right, evidence in one screen. For B2B security products.',
  },
  'cult-ui--hero-color-panel': {
    zh: '右侧色板随内容切换，左侧保持稳定的标题与操作。适合需要展示多个主题的产品首屏。',
    en: 'A colour panel changes with the content while the headline and actions stay put. For products that need to show several themes.',
  },
  'cult-ui--illustration-card-grid': {
    zh: '三张带插画的功能卡并排，每张只讲一件事。适合功能介绍、引导和定价旁的能力区。',
    en: 'Three illustrated feature cards side by side, each making one point. For feature sections, onboarding and pricing support.',
  },
  'smoothui--features-2': {
    zh: '一句价值主张加一组不对称功能块，数字与说明各占其位。适合 B2B 产品首页的能力区。',
    en: 'One value proposition with an asymmetric set of feature blocks, each number and note in place. For a B2B homepage.',
  },
  'smoothui--book': {
    zh: '一本能翻的 3D 书，悬停时书页展开。适合出版物、课程和品牌故事。',
    en: 'A 3D book that opens as you hover. For publications, courses and brand stories.',
  },
  'smoothui--price-flow': {
    zh: '切换套餐时价格数字滚动变化，前后值都看得见。适合订阅与套餐比较。',
    en: 'Prices roll when you switch plans, keeping both values visible. For subscriptions and plan comparison.',
  },
  'smoothui--testimonials-3': {
    zh: '星级评价按网格排开，引用保持短，名字和角色在下面。适合 SaaS 的口碑区。',
    en: 'Star ratings in a grid, short quotes, names and roles beneath. For a SaaS testimonial section.',
  },
  'magicui--bento-grid': {
    zh: '便当格把产品能力拆成大小不一的块，重要的一条占两格。适合功能介绍与落地页。',
    en: 'Bento cells break product capabilities into unequal blocks, the important one taking two. For feature sections and landing pages.',
  },
  'magicui--animated-list': {
    zh: '列表逐条延迟入场，像通知自己排好队。适合活动流、日志和提醒。',
    en: 'List items arrive one after another like notifications finding their order. For activity feeds, logs and alerts.',
  },
  'magicui--number-ticker': {
    zh: '数字滚动到目标值，适合展示用户数、销售额和实时指标。',
    en: 'A number rolls to its target, useful for user counts, revenue and live metrics.',
  },
  'magicui--hexagon-pattern': {
    zh: '一层六边形网格作为背景，密度和明度都可调。适合产品页的安静底层。',
    en: 'A hexagon grid as a background layer, with adjustable density and brightness. A quiet base for product pages.',
  },
  'kokonut--contact-sheet': {
    zh: '一张接触印样式的照片总览，成片按胶片格排列，点一张就展开。适合摄影和影像项目。',
    en: 'A contact-sheet overview with frames laid out like film; open one to expand. For photography and moving-image projects.',
  },
  'kokonut--boarding-pass': {
    zh: '一张登机牌把航班、登机口和座位排成真实票据的层级。适合旅行产品与行程卡。',
    en: 'A boarding pass with flight, gate and seat arranged like a real ticket. For travel products and itinerary cards.',
  },
  'kokonut--bento-grid': {
    zh: '四块仪表拼成一屏收入、用户、活动和笔记，数字与趋势一起出现。适合分析工具首页。',
    en: 'Four dashboard cells cover revenue, users, activity and notes, numbers and trends together. For an analytics product homepage.',
  },
  'kokonut--apple-activity-card': {
    zh: '把活动圆环、目标数值和剩余量放在一张卡里，进度一眼可见。适合健康与习惯追踪。',
    en: 'Activity rings, goal values and remaining time in one card, progress visible at a glance. For health and habit tracking.',
  },
  'motion-primitives--scroll-progress': {
    zh: '页面顶部一条细进度线，读长文时始终知道还剩多少。适合文章、文档和教程。',
    en: 'A thin progress line at the top of the page, showing how much of a long read remains. For articles, docs and tutorials.',
  },
  'motion-primitives--tilt': {
    zh: '卡片跟随指针轻微倾斜，移开后回到平面。适合作品卡和商品展示。',
    en: 'The card tilts slightly with the pointer and settles back. For portfolio and product displays.',
  },
  'motion-primitives--image-comparison': {
    zh: '拖动分隔线比较同一处的前后变化，两张图始终对齐。适合修图、设计和改版对照。',
    en: 'Drag the divider to compare before and after at the same spot, with both images aligned. For retouching, design and redesign comparison.',
  },
  'motion-primitives--accordion': {
    zh: '折叠面板只展开一组，标题始终留在可点范围。适合 FAQ、设置和长说明。',
    en: 'An accordion opens one group at a time with every heading still reachable. For FAQs, settings and long explanations.',
  },
  'motif--thinking-block': {
    zh: '一段限高的推理窗口，底部渐隐提示还有内容，新行从下方顶入。适合智能体的思考过程。',
    en: 'A height-limited reasoning window with a fade that hints at more, new lines pushing in from below. For agent thinking states.',
  },
  'motif--cover-fan': {
    zh: '空状态的一叠封面卡，略露边缘，悬停抽出一张。适合内容库、歌单和收藏。',
    en: 'A fan of cover cards in an empty state, edges peeking out, one drawn on hover. For libraries, playlists and collections.',
  },
  'motif--activity-heatmap': {
    zh: '一年的每日活跃度按 GitHub 风格排成格子，颜色深浅表示做了多少。适合习惯与使用记录。',
    en: 'A year of daily activity in GitHub-style cells, colour depth showing how much happened. For habits and usage history.',
  },
  'motif--diff': {
    zh: '一个文件的改动按审阅习惯读：新增绿、删除红，改动的词被单独标出。适合代码审阅和版本记录。',
    en: 'A file diff read like a review: additions green, deletions red, changed words called out. For code review and version history.',
  },
};

const NAME_WORDS: Array<[string, string]> = [
  ['face-id', '面容解锁'], ['face id', '面容解锁'], ['v0-button', 'v0 按钮'], ['group', '组'], ['unlock', '解锁'], ['interactive', '互动'], ['hover', '悬停'],
  ['button', '按钮'], ['btn', '按钮'], ['card', '卡片'], ['input', '输入框'], ['textarea', '多行输入'],
  ['select', '选择器'], ['slider', '滑块'], ['range', '范围'], ['tabs', '标签页'], ['tab', '标签页'],
  ['menu', '菜单'], ['navbar', '导航栏'], ['nav', '导航'], ['dock', '停靠栏'], ['dialog', '对话框'],
  ['drawer', '抽屉'], ['sheet', '面板'], ['modal', '弹窗'], ['popover', '浮层'], ['tooltip', '提示'],
  ['toast', '通知'], ['badge', '徽标'], ['avatar', '头像'], ['table', '表格'], ['chart', '图表'],
  ['graph', '图表'], ['progress', '进度'], ['loader', '加载'], ['loading', '加载'], ['skeleton', '骨架屏'],
  ['spinner', '加载环'], ['switch', '开关'], ['checkbox', '复选框'], ['radio', '单选'], ['form', '表单'],
  ['field', '字段'], ['command', '命令面板'], ['palette', '调色板'], ['carousel', '轮播'], ['accordion', '折叠面板'],
  ['banner', '横幅'], ['grid', '网格'], ['gallery', '画廊'], ['hero', '首屏'], ['footer', '页脚'],
  ['header', '页头'], ['section', '区块'], ['pricing', '价格'], ['testimonial', '评价'], ['feature', '特性'],
  ['stat', '统计'], ['metric', '指标'], ['stepper', '步骤条'], ['pagination', '分页'], ['breadcrumb', '面包屑'],
  ['sidebar', '侧栏'], ['toolbar', '工具栏'], ['search', '搜索'], ['prompt', '提示输入'], ['message', '消息'],
  ['chat', '对话'], ['agent', '智能体'], ['voice', '语音'], ['file', '文件'], ['upload', '上传'],
  ['attachment', '附件'], ['code', '代码'], ['text', '文字'], ['type', '字体'], ['cursor', '光标'],
  ['background', '背景'], ['pattern', '图案'], ['glass', '玻璃'], ['halo', '光晕'], ['beam', '光束'],
  ['glow', '辉光'], ['gradient', '渐变'], ['shine', '光泽'], ['shimmer', '微光'], ['reveal', '揭示'],
  ['scroll', '滚动'], ['parallax', '视差'], ['marquee', '跑马灯'], ['orbit', '轨道'], ['orb', '球体'],
  ['wave', '波浪'], ['ripple', '涟漪'], ['particle', '粒子'], ['noise', '噪点'], ['dither', '抖动'],
  ['texture', '纹理'], ['image', '图像'], ['photo', '照片'], ['video', '视频'], ['player', '播放器'],
  ['timer', '计时器'], ['gauge', '仪表'], ['dial', '拨盘'], ['pad', '面板'], ['keyboard', '键盘'],
  ['calendar', '日历'], ['date', '日期'], ['price', '价格'], ['amount', '金额'], ['currency', '货币'],
  ['transfer', '转账'], ['receipt', '收据'], ['ticket', '票券'], ['boarding', '登机'], ['profile', '个人资料'],
  ['notification', '通知'], ['bell', '铃铛'], ['activity', '活动'], ['status', '状态'], ['empty', '空状态'],
  ['error', '错误'], ['alert', '提醒'], ['copy', '复制'], ['sort', '排序'], ['drag', '拖动'],
  ['expand', '展开'], ['collapse', '收起'], ['hover', '悬停'], ['focus', '聚焦'], ['magnetic', '磁吸'],
  ['morph', '形变'], ['spring', '弹簧'], ['splash', '飞溅'], ['confetti', '彩纸'], ['sparkle', '闪烁'],
  ['typewriter', '打字机'], ['scramble', '乱码'], ['flip', '翻转'], ['stack', '堆叠'], ['depth', '纵深'],
  ['tilt', '倾斜'], ['rotate', '旋转'], ['gravity', '引力'], ['zoom', '缩放'], ['blur', '模糊'],
  ['lens', '镜片'], ['film', '胶片'], ['grain', '颗粒'], ['paper', '纸面'], ['ink', '墨色'],
  ['light', '光'], ['dark', '暗色'], ['aurora', '极光'], ['mesh', '网格光'], ['ribbon', '丝带'],
  ['bento', '便当盒'], ['comparison', '对比'], ['compare', '对比'], ['steps', '步骤'], ['sparkline', '迷你图'],
  ['metric', '指标'], ['project', '项目'], ['product', '产品'], ['story', '故事'], ['media', '媒体'],
  ['gallery', '画廊'], ['lightbox', '灯箱'], ['timeline', '时间线'], ['onboarding', '引导'], ['wizard', '向导'],
  ['vote', '投票'], ['poll', '投票'], ['reaction', '回应'], ['emoji', '表情'], ['speech', '语音'],
  ['bubble', '气泡'], ['tweet', '推文'], ['terminal', '终端'], ['mac', 'Mac'], ['phone', '手机'],
  ['mask', '遮罩'], ['clip', '裁切'], ['squish', '挤压'], ['sticker', '贴纸'], ['peel', '撕开'],
  ['sling', '弹弓'], ['warp', '扭曲'], ['sliced', '切片'], ['threads', '线程'], ['waves', '波浪'],
  ['topography', '地形'], ['ripple', '涟漪'], ['distortion', '扭曲'], ['specular', '高光'], ['backlight', '逆光'],
  ['silk', '丝绸'], ['cloud', '云'], ['galaxy', '星系'], ['globe', '地球'], ['android', '安卓'],
  ['meteor', '流星'], ['particles', '粒子'], ['shapes', '形状'], ['sparkles', '星光'], ['stars', '星星'],
  ['dock', '停靠栏'], ['rail', '窄栏'], ['floating', '浮动'], ['nested', '嵌套'], ['expanded', '展开'],
  ['magnification', '放大'], ['labels', '标签'], ['mobile', '移动'], ['chrome', '铬色'], ['magnetic', '磁吸'],
];

const NAME_PHRASES: Record<string, string> = {
  'unlock face id': '面容解锁',
  'face id': '面容解锁',
  'gradient button group': '渐变按钮组',
  'three d carousel': '三维轮播',
  'dither image': '抖动图像',
  'hero dithering': '首屏抖动视觉',
  'hero color panel': '首屏色板',
  'marketing feature code': '功能说明区',
  'agent suggest card stack': '智能体建议卡堆叠',
  'contact sheet': '接触印样',
  'apple activity card': 'Apple 活动卡',
  'boarding pass': '登机牌',
  'scroll progress': '滚动进度',
  'image comparison': '图像对比',
  'bento grid': '便当格',
  'features 2': '特性区',
  'testimonials 3': '评价区',
  'number ticker': '数字滚动',
  'animated list': '动态列表',
  'hexagon pattern': '六边形背景',
  'magic bento': '便当格功能卡',
  'card swap': '卡片交换',
  'dither veil': '抖动遮罩',
  'ascii text': 'ASCII 文字',
  'code block': '代码块',
  'ai prompt input': 'AI 提示输入',
  'price flow': '价格滚动',
  'cover fan': '封面扇形',
  'thinking block': '推理窗口',
  'activity heatmap': '活跃度热力图',
  'provider logo': '服务商标志',
  'pixel card': '像素卡片',
  'halftone reveal': '半调揭示',
  'pixel heading word': '像素标题',
  'dynamic island': '灵动岛',
  'feature voting': '功能投票',
  'side panel': '侧边面板',
  'intro disclosure': '引导展开',
  'family drawer': '家族抽屉',
  'rich popover': '丰富浮层',
  'custom views': '自定义视图',
};

function normalizedName(value: string) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_\.]+/g, ' ')
    .replace(/-/g, ' ')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeEnglish(value: string) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_\.]+/g, ' ')
    .replace(/-/g, ' ')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

export function zhName(specimen: Specimen) {
  const raw = specimen.familyTitle || specimen.en || specimen.title;
  if (/[\u4e00-\u9fff]/.test(raw)) return raw;
  const lower = raw.toLowerCase();
  const phrase = NAME_PHRASES[normalizedName(raw)];
  if (phrase) return phrase;
  const direct = NAME_WORDS.find(([key]) => key.includes('-') && lower === key);
  if (direct) return direct[1];
  const words = tokenizeEnglish(raw);
  let out = '';
  let matched = 0;
  for (const word of words) {
    const hit = NAME_WORDS.find(([key]) => key === word);
    if (hit) {
      out += hit[1];
      matched += 1;
    } else if (/^[0-9]+$/.test(word)) {
      out += word;
    } else if (word === 'ai') {
      out += 'AI ';
    } else if (word === 'ui') {
      out += ' UI ';
    } else {
      out += ' ' + word + ' ';
    }
  }
  out = out.replace(/\s+/g, ' ').trim();
  if (matched >= Math.max(1, Math.ceil(words.length / 2))) {
    let cleaned = out.replace(/\s+([\u4e00-\u9fff])/g, '$1');
    cleaned = cleaned.replace(/[A-Za-z][A-Za-z0-9-]*/g, (token) => (
      /^(ai|ui|ux|webgl|figma|macos|v0|3d|api|css|svg|html|glsl|react|tailwind|motion|base|pro|next)$/i.test(token) ? token : ''
    ));
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
    if (/[\u4e00-\u9fff]/.test(cleaned)) return cleaned;
  }
  return raw;
}

const SMALL_WORDS = new Set(['a', 'an', 'and', 'at', 'by', 'for', 'from', 'in', 'of', 'on', 'or', 'the', 'to', 'with']);

export function enTitle(specimen: Specimen) {
  if (specimen.origin === 'crafted') {
    const family = FAMILIES.find((item) => item.id === specimen.family);
    const behavior = BEHAVIOR_EN[specimen.variety] || specimen.variety;
    return (family?.en || specimen.familyTitle) + ' / ' + behavior;
  }
  const raw = (specimen.en || specimen.title || '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[-_]+/g, ' ').trim();
  if (!raw) return specimen.title;
  return raw
    .split(/\s+/)
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (['ai', 'ui', 'ux', '3d', 'api'].includes(lower)) return word.toUpperCase();
      if (lower === 'v0') return 'v0';
      if (lower === 'id') return 'ID';
      if (index > 0 && SMALL_WORDS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

export type WorkCopy = {
  title: string;
  kicker: string;
  description: string;
  use: string;
  category: string;
  behavior: string;
  material: string;
};

export function workCopy(specimen: Specimen, lang: Lang): WorkCopy {
  const family = FAMILIES.find((item) => item.id === specimen.family);
  const category = lang === 'zh' ? specimen.categoryTitle : CATEGORY_EN[specimen.category] || specimen.categoryTitle;
  const behavior = lang === 'zh' ? specimen.varietyLabel : BEHAVIOR_EN[specimen.variety] || specimen.varietyLabel;
  const material = lang === 'zh' ? specimen.materialLabel : family?.materials.find((item) => item.key === specimen.material)?.en || specimen.materialLabel;
  const curated = CURATED[specimen.id] || CURATED_MORE[specimen.id];

  const rawTitle = specimen.title?.trim() || '';
  const titleIsSentence = specimen.origin === 'source' && (rawTitle.length >= 14 || /[，。；]/.test(rawTitle));
  let displayTitle = lang === 'zh'
    ? (specimen.origin === 'crafted' ? specimen.title : zhName(specimen))
    : enTitle(specimen);
  if (lang === 'zh' && specimen.origin === 'source' && !/[\u4e00-\u9fff]/.test(displayTitle)) {
    displayTitle = specimen.categoryTitle + ' / ' + specimen.varietyLabel;
  }

  if (titleIsSentence) {
    const translated = zhName(specimen);
    if (lang === 'zh' && (translated === rawTitle || !translated.trim())) {
      displayTitle = specimen.categoryTitle + ' / ' + specimen.varietyLabel;
    } else if (lang === 'zh') {
      displayTitle = translated;
    }
  }

  let description = '';
  if (curated) {
    description = curated[lang];
  } else if (lang === 'zh') {
    if (specimen.origin === 'crafted') {
      const base = family?.description || specimen.subtitle || '';
      const detail = BEHAVIOR_NOTE_ZH[specimen.variety] || '';
      description = [detail, base].filter(Boolean).join(' ');
    } else if (titleIsSentence) {
      description = rawTitle.endsWith('。') ? rawTitle : rawTitle + '。';
    } else {
      const usage = (CATEGORY_USE_ZH[specimen.category] || '').replace(/^适合/, '');
      description = (specimen.libraryLabel || '来源库') + ' 的一件' + specimen.categoryTitle + '组件，保留原有交互。' + (usage ? '适合' + usage : '');
    }
  } else if (specimen.origin === 'crafted') {
    const base = FAMILY_EN_DESCRIPTION[specimen.family] || (family ? family.en + ' is a crafted edition in the atlas.' : '');
    const detail = BEHAVIOR_NOTE_EN[specimen.variety] || '';
    description = [detail, base].filter(Boolean).join(' ');
  } else {
    description = 'A ' + (CATEGORY_EN[specimen.category] || specimen.category).toLowerCase() + ' component adapted from ' + (specimen.libraryLabel || 'an open-source library') + '. It keeps the original interaction and is re-set in this site\'s type, colour and keyboard system.';
  }

  return {
    title: displayTitle,
    kicker: category + ' · ' + behavior,
    description,
    use: lang === 'zh' ? CATEGORY_USE_ZH[specimen.category] || '' : CATEGORY_USE_EN[specimen.category] || '',
    category,
    behavior,
    material,
  };
}

const CATEGORY_ZH: Record<string, string> = {
  actions: '操作', inputs: '输入', navigation: '导航', overlays: '浮层', feedback: '反馈',
  data: '数据', cards: '卡片', sections: '区块', ai: 'AI 界面', type: '文字',
  motion: '动效', surface: '表面', instruments: '仪器',
};

export function categoryLabel(category: string, lang: Lang) {
  return lang === 'zh' ? CATEGORY_ZH[category] || category : CATEGORY_EN[category] || category;
}

export function primaryWorkCopy(specimen: Specimen, lang: Lang) {
  return workCopy(specimen, lang);
}
export function behaviorLabel(key: string, fallback: string, lang: Lang) {
  return lang === 'zh' ? fallback : BEHAVIOR_EN[key] || fallback;
}