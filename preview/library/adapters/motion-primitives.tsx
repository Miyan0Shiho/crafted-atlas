import React, { useRef, useState } from 'react';
import { BookOpen, Command, Folder, Home, Image, Layers, Plus } from 'lucide-react';

type PreviewConfig = {
  props?: Record<string, unknown>;
  children?: React.ReactNode;
  style?: React.CSSProperties;
  dark?: boolean;
  render?: (Component: any) => React.ReactNode;
};

type Module = Record<string, any>;
const action = 'rounded-lg border border-current/15 bg-white/80 px-4 py-2 text-sm text-zinc-800 shadow-sm transition hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4';
const stage: React.CSSProperties = { width: 'min(560px, 100%)', minHeight: 280, position: 'relative' };
const landscape = (night = false) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="${night ? '#142b56' : '#d9eaf2'}"/><stop offset="1" stop-color="${night ? '#8f7bac' : '#f4d6b5'}"/></linearGradient></defs><path fill="url(#a)" d="M0 0h800v520H0z"/><circle cx="610" cy="115" r="45" fill="${night ? '#f4e9bc' : '#ffdc9a'}"/><path d="M0 350 190 140 370 350 500 210 800 370V520H0" fill="${night ? '#254969' : '#689693'}"/><path d="m0 430 250-155 280 145 270-95v195H0" fill="${night ? '#122e4a' : '#356b71'}"/><path d="m0 470 320-80 480 100v30H0" fill="${night ? '#0e233a' : '#25535b'}"/></svg>`);

function NumberDemo({ module: m, sliding = false }: { module: Module; sliding?: boolean }) {
  const [value, setValue] = useState(128);
  const C = sliding ? m.SlidingNumber : m.AnimatedNumber;
  return <div className="flex flex-col items-center gap-7"><div className="text-6xl font-medium tabular-nums"><C value={value} /></div><div className="flex gap-3"><button className={action} onClick={() => setValue(v => Math.max(0, v - 17))}>−17</button><button className={action} onClick={() => setValue(v => v + 29)}>+29</button></div></div>;
}

function TextDemo({ module: m, name }: { module: Module; name: string }) {
  const [version, setVersion] = useState(0);
  const [word, setWord] = useState(0);
  const titles = ['Shape the moment', 'Make it move', 'Keep exploring'];
  const symbols: Record<string, string> = {
    'text-effect': 'TextEffect', 'text-roll': 'TextRoll', 'text-scramble': 'TextScramble',
    'text-shimmer': 'TextShimmer', 'text-shimmer-wave': 'TextShimmerWave', 'text-morph': 'TextMorph',
  };
  const C = m[symbols[name]];
  const options = name === 'text-effect' ? { preset: 'blur', per: 'char' }
    : name === 'text-scramble' ? { duration: 1.2, speed: .045 }
      : name === 'text-shimmer-wave' ? { duration: 1.4, yDistance: 6 }
        : {};
  return <div className="flex w-full flex-col items-center gap-8"><C key={name === 'text-morph' ? name : version} className="text-center text-4xl font-medium tracking-tight sm:text-5xl" {...options}>{titles[word]}</C><button className={action} onClick={() => { setVersion(v => v + 1); setWord(v => (v + 1) % titles.length); }}>换一句，再播放</button></div>;
}

function ReplayGroup({ module: m, inView = false }: { module: Module; inView?: boolean }) {
  const [version, setVersion] = useState(0);
  const tiles = ['#d6b38a', '#80a5a1', '#42616f'].map((color, index) => <div key={color} className="flex h-32 w-24 items-end rounded-xl p-4 font-mono text-white sm:w-32" style={{ background: color }}>{String(index + 1).padStart(2, '0')}</div>);
  return <div className="flex w-full flex-col items-center gap-6">{inView
    ? <m.InView key={version} variants={{ hidden: { opacity: 0, y: 40, filter: 'blur(8px)' }, visible: { opacity: 1, y: 0, filter: 'blur(0px)' } }} once={false}><div className="flex gap-3">{tiles}</div></m.InView>
    : <m.AnimatedGroup key={version} preset="blur-slide" className="flex gap-3">{tiles}</m.AnimatedGroup>}<button className={action} onClick={() => setVersion(v => v + 1)}>重新入场</button></div>;
}

function TransitionDemo({ module: m }: { module: Module }) {
  const [active, setActive] = useState(0);
  return <div style={stage}><div className="mb-7 flex gap-2">{['探索', '构造', '呈现'].map((label, i) => <button className={action} aria-pressed={active === i} key={label} onClick={() => setActive(i)}>{label}</button>)}</div><m.TransitionPanel activeIndex={active} transition={{ duration: .28 }} variants={{ enter: { opacity: 0, y: 16, filter: 'blur(4px)' }, center: { opacity: 1, y: 0, filter: 'blur(0px)' }, exit: { opacity: 0, y: -12, filter: 'blur(4px)' } }}>{['从一个想法开始', '让形态回应操作', '把细节留在眼前'].map((text, i) => <div key={text} className="flex h-44 items-center justify-center rounded-2xl text-2xl font-medium" style={{ background: ['#e5dccd', '#d4e2df', '#d6dbe5'][i] }}>{text}</div>)}</m.TransitionPanel></div>;
}

function ScrollDemo({ module: m }: { module: Module }) {
  const containerRef = useRef<HTMLDivElement>(null);
  return <div className="relative w-full overflow-hidden rounded-2xl border border-zinc-300"><m.ScrollProgress containerRef={containerRef} className="absolute top-0 z-10 h-1.5 bg-emerald-600" /><div ref={containerRef} className="h-80 overflow-y-auto p-7"><h3 className="mb-7 text-xl font-medium">向下滚动，观察进度</h3>{Array.from({ length: 9 }, (_, i) => <p className="mb-12 leading-8 text-zinc-600" key={i}>{String(i + 1).padStart(2, '0')} / 每一小段移动都延续当前位置。进度条读取这个窗口的真实滚动距离，滑动到底部再返回顶部。</p>)}</div></div>;
}

export function getMotionPrimitivesConfig(name: string, m: Module): PreviewConfig {
  const base = { style: { ...stage, display: 'grid', placeItems: 'center' } };
  switch (name) {
    case 'toolbar-dynamic':
    case 'toolbar-expandable':
      return base;
    case 'animated-number': return { ...base, render: () => <NumberDemo module={m} /> };
    case 'sliding-number': return { ...base, render: () => <NumberDemo module={m} sliding /> };
    case 'text-effect': case 'text-roll': case 'text-scramble': case 'text-shimmer': case 'text-shimmer-wave': case 'text-morph':
      return { ...base, render: () => <TextDemo module={m} name={name} /> };
    case 'animated-group': return { ...base, render: () => <ReplayGroup module={m} /> };
    case 'in-view': return { ...base, render: () => <ReplayGroup module={m} inView /> };
    case 'transition-panel': return { ...base, render: () => <TransitionDemo module={m} /> };
    case 'scroll-progress': return { ...base, render: () => <ScrollDemo module={m} /> };
    case 'accordion':
      return { ...base, render: () => <m.Accordion className="w-full">{[['layout', '连续的布局变化', '展开任意一行，其他内容随着高度连续移动。'], ['motion', '可打断的动效', '切换不同的条目，体验高度与内容淡入的配合。'], ['details', '藏在操作里的细节', '同一条目再次点击即可收起。']].map(([value, title, content]) => <m.AccordionItem key={value} value={value} className="border-b border-zinc-300 py-4"><m.AccordionTrigger className="flex w-full items-center justify-between text-left font-medium">{title}<Plus size={18} /></m.AccordionTrigger><m.AccordionContent className="pt-4 leading-7 text-zinc-500">{content}</m.AccordionContent></m.AccordionItem>)}</m.Accordion> };
    case 'animated-background':
      return { ...base, render: () => <div className="flex rounded-xl bg-zinc-200/70 p-1.5"><m.AnimatedBackground defaultValue="overview" enableHover className="rounded-lg bg-white shadow-sm">{['overview', 'activity', 'settings'].map((id, i) => <button key={id} data-id={id} className="relative px-5 py-3 text-sm">{['概览', '动态', '设置'][i]}</button>)}</m.AnimatedBackground></div> };
    case 'border-trail':
      return { ...base, render: () => <div className="relative grid h-52 w-80 place-items-center overflow-hidden rounded-2xl border border-zinc-300 bg-white"><m.BorderTrail size={72} style={{ boxShadow: '0 0 24px 8px #14b8a6' }} /><div className="text-center"><Layers className="mx-auto mb-3 text-emerald-600" size={36} /><p className="text-xl font-medium">沿着边界流动</p><p className="mt-2 text-sm text-zinc-500">Border trail</p></div></div> };
    case 'carousel':
      return { ...base, render: () => <m.Carousel className="w-full"><m.CarouselContent>{['01 · 远山', '02 · 月下', '03 · 旷野'].map((label, i) => <m.CarouselItem key={label} className="p-2"><div className="relative h-64 overflow-hidden rounded-2xl"><img src={landscape(i === 1)} alt={label} className="h-full w-full object-cover" style={i === 2 ? { filter: 'hue-rotate(35deg)' } : undefined} /><span className="absolute bottom-5 left-6 text-2xl font-medium text-white">{label}</span></div></m.CarouselItem>)}</m.CarouselContent><m.CarouselNavigation alwaysShow /><m.CarouselIndicator className="mt-4" /></m.Carousel> };
    case 'cursor':
      return { ...base, render: () => <div className="relative flex h-72 w-full items-center justify-center overflow-hidden rounded-2xl bg-zinc-900 text-white"><m.Cursor attachToParent><div className="flex items-center gap-2 rounded-full bg-amber-200 px-3 py-2 text-xs font-medium text-zinc-900"><Command size={13} /> Explore</div></m.Cursor><div className="pointer-events-none text-center"><p className="text-3xl font-medium">移入这片区域</p><p className="mt-3 text-zinc-400">自定义光标跟随你的指针</p></div></div> };
    case 'dialog':
      return { ...base, render: () => <m.Dialog><m.DialogTrigger className={action}>打开动效对话框</m.DialogTrigger><m.DialogContent className="w-[min(420px,90vw)] rounded-2xl border border-zinc-300 bg-white p-7 shadow-2xl"><m.DialogHeader><m.DialogTitle className="text-xl font-semibold">在同一个节奏里</m.DialogTitle><m.DialogDescription className="mt-3 leading-7 text-zinc-500">窗口进入、背景变暗与退出动画共享连续的运动。</m.DialogDescription></m.DialogHeader><m.DialogClose className={action}>关闭窗口</m.DialogClose></m.DialogContent></m.Dialog> };
    case 'disclosure':
      return { ...base, render: () => <m.Disclosure className="w-full max-w-md rounded-xl border border-zinc-300 bg-white p-5"><m.DisclosureTrigger><button className="flex w-full items-center justify-between text-left font-medium">这个折叠面板如何变化？<Plus size={18} /></button></m.DisclosureTrigger><m.DisclosureContent><p className="pt-5 leading-7 text-zinc-500">实际内容驱动容器高度。再次点击标题，内容退出后，面板会连续收回。</p></m.DisclosureContent></m.Disclosure> };
    case 'dock':
      return { ...base, render: () => <m.Dock magnification={78} panelHeight={64} className="rounded-2xl border border-zinc-300 bg-zinc-200/70 px-3">{[[Home, '主页'], [Folder, '文件'], [Image, '图片'], [BookOpen, '笔记']].map(([Icon, label]: any) => <m.DockItem key={label} className="rounded-xl bg-white shadow-sm"><m.DockLabel>{label}</m.DockLabel><m.DockIcon><Icon className="h-full w-full p-2.5 text-zinc-700" /></m.DockIcon></m.DockItem>)}</m.Dock> };
    case 'glow-effect':
      return { ...base, render: () => <div className="relative"><m.GlowEffect colors={['#85c9b8', '#efb276', '#bd9dce']} mode="colorShift" blur="strong" duration={4} /><button className="relative rounded-xl bg-zinc-900 px-12 py-6 text-xl text-white">流动的光晕</button></div> };
    case 'image-comparison':
      return { ...base, render: () => <m.ImageComparison className="h-72 w-full rounded-2xl" enableHover><m.ImageComparisonImage src={landscape()} alt="白昼山景" position="left" /><m.ImageComparisonImage src={landscape(true)} alt="月下山景" position="right" /><m.ImageComparisonSlider className="w-0.5 bg-white" /></m.ImageComparison> };
    case 'infinite-slider':
      return { ...base, render: () => <div className="w-full overflow-hidden"><m.InfiniteSlider gap={20} speed={45} speedOnHover={12}>{['SHAPE', 'MOTION', 'SPACE', 'RHYTHM', 'DETAIL'].map((label, i) => <div key={label} className="grid h-28 w-40 place-items-center rounded-xl text-lg font-medium tracking-wider" style={{ background: ['#d4e3df', '#e8dbc8', '#d8ddea'][i % 3] }}>{label}</div>)}</m.InfiniteSlider></div> };
    case 'magnetic':
      return { ...base, render: () => <div className="grid h-64 w-full place-items-center"><m.Magnetic intensity={.35} range={140} actionArea="parent"><button className="rounded-full bg-zinc-900 px-10 py-7 text-lg text-white">靠近，跟着你移动 ↗</button></m.Magnetic></div> };
    case 'morphing-dialog':
      return { ...base, render: () => <m.MorphingDialog transition={{ type: 'spring', bounce: .08, duration: .45 }}><m.MorphingDialogTrigger className="flex items-center gap-4 overflow-hidden rounded-2xl border border-zinc-200 bg-white p-3 text-left"><m.MorphingDialogImage src={landscape()} alt="远山" className="h-20 w-24 rounded-xl object-cover" /><div><m.MorphingDialogTitle className="text-lg font-medium">远山，一次短途旅行</m.MorphingDialogTitle><m.MorphingDialogSubtitle className="mt-1 text-sm text-zinc-500">点击这幅画面</m.MorphingDialogSubtitle></div></m.MorphingDialogTrigger><m.MorphingDialogContainer><m.MorphingDialogContent className="relative w-[min(560px,90vw)] overflow-hidden rounded-3xl bg-white"><m.MorphingDialogImage src={landscape()} alt="展开的远山" className="h-64 w-full object-cover" /><div className="p-7"><m.MorphingDialogTitle className="text-2xl font-medium">远山，一次短途旅行</m.MorphingDialogTitle><m.MorphingDialogSubtitle className="mt-2 text-zinc-500">从缩略画面延展到完整故事</m.MorphingDialogSubtitle><m.MorphingDialogDescription className="mt-5 leading-7 text-zinc-600">图像、标题与副标题在两个状态之间保持各自的身份，并沿着同一条运动轨迹过渡。</m.MorphingDialogDescription></div><m.MorphingDialogClose className="absolute right-4 top-4 rounded-full bg-white p-2" /></m.MorphingDialogContent></m.MorphingDialogContainer></m.MorphingDialog> };
    case 'morphing-popover':
      return { ...base, render: () => <m.MorphingPopover className="relative h-60 w-80"><m.MorphingPopoverTrigger className={action}>留下一个想法</m.MorphingPopoverTrigger><m.MorphingPopoverContent className="left-0 top-0 w-80 rounded-2xl border border-zinc-300 bg-white p-5 shadow-xl"><label className="mb-3 block font-medium" htmlFor="morph-feedback">想改善哪个细节？</label><textarea id="morph-feedback" className="h-24 w-full resize-none rounded-lg border border-zinc-300 p-3 text-sm" placeholder="在这里输入反馈…" /><p className="mt-3 text-xs text-zinc-500">点击面板外或按 Escape 收回</p></m.MorphingPopoverContent></m.MorphingPopover> };
    case 'progressive-blur':
      return { ...base, render: () => <div className="relative h-72 w-full overflow-hidden rounded-2xl"><img src={landscape()} alt="渐进模糊的山景" className="h-full w-full object-cover" /><m.ProgressiveBlur direction="bottom" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2" blurIntensity={1.5} /><p className="absolute bottom-7 left-7 text-3xl font-medium text-white">风景逐渐消隐</p></div> };
    case 'spinning-text':
      return { ...base, render: () => <div className="relative grid h-64 w-64 place-items-center"><m.SpinningText className="absolute left-1/2 top-1/2" radius={9.5} fontSize={1} duration={18}>CREATE · EXPLORE · REPEAT · </m.SpinningText><Layers className="text-zinc-700" size={44} /></div> };
    case 'spotlight':
      return { ...base, render: () => <div className="relative grid h-72 w-full place-items-center overflow-hidden rounded-2xl bg-zinc-950 text-white"><m.Spotlight size={220} className="bg-emerald-200/35 blur-3xl" /><div className="pointer-events-none text-center"><p className="text-4xl font-medium">Follow the light</p><p className="mt-4 text-sm text-zinc-400">移动指针，照亮这一处</p></div></div> };
    case 'text-loop':
      return { ...base, render: () => <div className="flex flex-wrap items-baseline justify-center gap-3 text-4xl font-medium"><span className="text-zinc-400">Build with</span><m.TextLoop interval={2.2}>{['care', 'motion', 'curiosity'].map(word => <span key={word} className="text-emerald-700">{word}</span>)}</m.TextLoop></div> };
    case 'tilt':
      return { ...base, render: () => <m.Tilt rotationFactor={14} className="w-80"><div className="relative h-56 overflow-hidden rounded-2xl bg-zinc-900 p-7 text-white"><div className="absolute -right-10 -top-10 h-56 w-56 rounded-full border-[28px] border-amber-200/70" /><div className="relative flex h-full flex-col justify-between"><Layers size={30} /><div><p className="text-xs tracking-[.24em] text-zinc-400">POINTER / PERSPECTIVE</p><p className="mt-2 text-3xl font-medium">换一个角度</p></div></div></div></m.Tilt> };
    default:
      throw new Error(`Motion Primitives 缺少专用预览：${name}`);
  }
}
