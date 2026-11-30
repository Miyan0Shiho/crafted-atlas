import React, { useRef, useState } from 'react';
import { ArrowUpRight, Bookmark, Check, Compass, FileText, Home, Image, Layers, Palette, Plus, Sparkles } from 'lucide-react';

type PreviewConfig = {
  props?: Record<string, any>;
  children?: React.ReactNode;
  style?: React.CSSProperties;
  dark?: boolean;
  render?: (Component: any) => React.ReactNode;
};

const art = Array.from({ length: 6 }, (_, i) => `/samples/landscape-${i + 1}.svg`);
const titles = ['Ember', 'Tideline', 'Dune', 'Iris', 'Forest', 'Twilight'];
const accents = ['#efaa74', '#74bfc4', '#d5ba7a', '#bf93c9', '#75b79b', '#91a5dc'];
const imageItems = art.map((image, i) => ({ image, alt: `Original ${titles[i]} landscape`, title: titles[i] }));
const srcItems = art.map((src, i) => ({ src, alt: `Original ${titles[i]} landscape`, title: titles[i], subtitle: 'Field studies' }));
const full: React.CSSProperties = { width: '100%', height: '100%', minHeight: 400 };
const stage: React.CSSProperties = {
  width: '100%', height: 480, minHeight: 400, display: 'grid', placeItems: 'center',
  position: 'relative', overflow: 'hidden', padding: 24, boxSizing: 'border-box',
  background: '#101113', color: '#f6f3e9', fontFamily: 'Inter, system-ui, sans-serif',
};
const buttonStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10,
  border: '1px solid #ffffff35', borderRadius: 14, background: '#f3e9d6',
  color: '#193f3d', padding: '14px 22px', font: '600 15px system-ui', cursor: 'pointer',
};
const textStyle: React.CSSProperties = {
  fontSize: 'clamp(32px, 6vw, 72px)', fontWeight: 750, letterSpacing: '-.045em', lineHeight: 1.12,
};

function Photo({ index = 0, style = {} }: { index?: number; style?: React.CSSProperties }) {
  return <img src={art[index % art.length]} alt={`${titles[index % art.length]} — original landscape illustration`}
    draggable={false} style={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover', ...style }} />;
}

function Editorial({ compact = false }: { compact?: boolean }) {
  return <article style={{ padding: compact ? 22 : 32, width: 290, boxSizing: 'border-box' }}>
    <Compass size={28} color="#efbc7c" />
    <p style={{ fontSize: 11, letterSpacing: '.18em', color: '#c2b6a0', marginTop: 28 }}>FIELD NOTES / 001</p>
    <h3 style={{ fontSize: 28, lineHeight: 1.08, letterSpacing: '-.04em', margin: '12px 0' }}>Follow your<br />curiosity.</h3>
    <p style={{ color: '#a6aaa8', fontSize: 13, lineHeight: 1.6, marginBottom: 0 }}>Small experiments. Unexpected discoveries.</p>
  </article>;
}

function CardFace({ back = false }: { back?: boolean }) {
  return <div style={{ width: '100%', height: '100%', position: 'relative', background: back ? '#123e44' : '#e8bf8e' }}>
    {back ? <><img src="/samples/card-back.svg" alt="Atlas card reverse" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></>
      : <><Photo /><strong style={{ position: 'absolute', bottom: 24, left: 24, color: '#fff4de', fontSize: 28 }}>Ember<br />Field study 01</strong></>}
  </div>;
}

function PointerScene({ Component, name }: { Component: any; name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState('Explore');
  const props = name === 'Crosshair' ? { containerRef: ref }
    : name === 'TargetCursor' ? { container: ref, targetSelector: '.atlas-cursor-target', hideDefaultCursor: false }
      : name === 'VariableProximity' ? {
        containerRef: ref, label: 'Move closer. Find a new perspective.', radius: 170,
        fontSize: 58, fromFontVariationSettings: "'wght' 200, 'opsz' 20", toFontVariationSettings: "'wght' 900, 'opsz' 70",
        fromColor: '#9ea6a2', toColor: '#f1c68d', scale: 1.08,
        style: { fontFamily: 'Atlas Variable, system-ui', maxWidth: 750, textAlign: 'center', lineHeight: 1.2 },
      } : name === 'SplashCursor' ? { contained: true } : {};
  const hasOwnContent = ['VariableProximity', 'DodgeField'].includes(name);
  return <div ref={ref} style={{ ...full, position: 'relative', display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
    <style>{`@font-face{font-family:'Atlas Variable';src:url('/samples/atlas-variable.ttf') format('truetype');font-weight:100 1000;font-stretch:25% 151%;font-display:swap}`}</style>
    <Component {...props} />
    {!hasOwnContent && <div style={{ position: 'relative', zIndex: 2, display: 'grid', gap: 28, justifyItems: 'center', pointerEvents: 'none' }}>
      <div style={{ ...textStyle, maxWidth: 600, textAlign: 'center' }}>A little motion.<br />A new perspective.</div>
      <div style={{ display: 'flex', gap: 12, pointerEvents: 'auto' }}>
        {['Explore', 'Collect'].map(label => <button key={label} type="button" className="atlas-cursor-target cursor-target" data-crosshair-target data-swarm-target data-label={label}
          onClick={() => setSelected(label)} aria-pressed={selected === label}
          style={{ ...buttonStyle, background: selected === label ? '#f3e9d6' : '#1d2524', color: selected === label ? '#193f3d' : '#f3e9d6' }}>{label}<ArrowUpRight size={17} /></button>)}
      </div>
    </div>}
  </div>;
}

function ScrollTextScene({ Component, name }: { Component: any; name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const props = { scrollContainerRef: ref, baseOpacity: 0.15, containerClassName: 'atlas-scroll-text' };
  return <div ref={ref} tabIndex={0} aria-label="Scroll to reveal the text" style={{ width: '100%', height: 480, overflowY: 'auto', padding: '0 6%', boxSizing: 'border-box' }}>
    <p style={{ color: '#a4aca9', margin: '32px 0 90px' }}>Scroll to explore ↓</p>
    <div style={{ ...textStyle, fontSize: name === 'ScrollFloat' ? 58 : 46 }}>
      <Component {...props}>The best ideas begin with a small shift in perspective.</Component>
    </div>
    <div style={{ height: 340 }} />
  </div>;
}

function NumericScene({ Component }: { Component: any }) {
  const [value, setValue] = useState(128);
  return <div style={{ display: 'grid', justifyItems: 'center', gap: 30 }}>
    <Component value={value} fontSize={100} />
    <div style={{ display: 'flex', gap: 12 }}>
      <button type="button" onClick={() => setValue(v => Math.max(0, v - 29))} style={buttonStyle}>− 29</button>
      <button type="button" onClick={() => setValue(v => v + 29)} style={buttonStyle}>+ 29</button>
    </div>
  </div>;
}

function RefineScene({ Component }: { Component: any }) {
  const [status, setStatus] = useState('generating');
  return <div style={{ display: 'grid', gap: 20, justifyItems: 'center' }}>
    <Component status={status} width={340} onRetry={() => setStatus('generating')}><Photo /></Component>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
      {['generating', 'refining', 'complete', 'error'].map(s => <button type="button" key={s} style={{ ...buttonStyle, padding: '8px 12px', fontSize: 12, opacity: status === s ? 1 : .55 }} onClick={() => setStatus(s)}>{s}</button>)}
    </div>
  </div>;
}

function ToastScene({ Component }: { Component: any }) {
  const [key, setKey] = useState(0);
  return <div style={{ display: 'grid', gap: 28, justifyItems: 'center' }}>
    <Component key={key} inline title="Field note saved" description="Ember was added to your collection." duration={0} closeButton icon={<Check size={20} />} />
    <button type="button" onClick={() => setKey(k => k + 1)} style={buttonStyle}>Show toast again</button>
  </div>;
}

function BlurScene({ Component }: { Component: any }) {
  const ref = useRef<HTMLDivElement>(null);
  return <div style={{ width: 440, maxWidth: '100%', height: 380, position: 'relative', overflow: 'hidden', borderRadius: 22 }}>
    <Photo style={{ position: 'absolute', inset: 0 }} />
    <div ref={ref} tabIndex={0} aria-label="Scroll field notes" style={{ position: 'absolute', inset: 0, padding: 28, overflowY: 'auto', background: '#09272b55' }}>
      <h3 style={{ fontSize: 34, marginTop: 10 }}>Field notes</h3>
      {titles.concat(titles).map((title, i) => <p key={i} style={{ fontSize: 22, margin: '34px 0', color: '#fff5dc' }}>{String(i + 1).padStart(2, '0')} / {title}</p>)}
    </div>
    <Component container={ref} position="bottom" height="8rem" strength={2} />
  </div>;
}

function GlassScene({ Component }: { Component: any }) {
  const backdrop = useRef<HTMLImageElement>(null);
  return <div style={{ width: '100%', height: 430, position: 'relative', display: 'grid', placeItems: 'center', overflow: 'hidden', borderRadius: 18 }}>
    <img ref={backdrop} src={art[0]} alt="Ember landscape behind glass" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
      <Component width={290} height={170} backdrop={backdrop}><span style={{ fontSize: 30, fontWeight: 700, color: '#fff7e3' }}>Glass, in motion.</span></Component>
    </div>
  </div>;
}

const textProps: Record<string, Record<string, any>> = {
  ASCIIText: { text: 'Hello, Atlas', textScale: .85 },
  BlurText: { text: 'Ideas come into focus.', className: 'atlas-large-text' },
  CircularText: { text: 'CREATE • EXPLORE • PLAY • ', size: 280, fontSize: 25 },
  CountUp: { from: 0, to: 1280, separator: ',', duration: 2.5 },
  CurvedLoop: { marqueeText: 'Creative code ✦ Fresh perspectives ✦ ', fontSize: 88, curveAmount: 220 },
  DecryptedText: { text: 'UNLOCK YOUR NEXT IDEA', animateOn: 'view', speed: 60 },
  DepthText: { text: 'Depth', fontSize: 'clamp(60px, 12vw, 140px)' },
  EchoText: { text: 'Echoes' },
  FallingText: { text: 'Great ideas have a gravity of their own.', highlightWords: ['ideas', 'gravity'], trigger: 'click', fontSize: '2rem' },
  FoldText: { text: 'Unfold the idea' },
  RotatingText: { texts: ['Create.', 'Explore.', 'Play.'], rotationInterval: 1800 },
  ShinyText: { text: 'Move toward the light', speed: 3 },
  Shuffle: { text: 'Stay curious', textAlign: 'center' },
  SplitText: { text: 'Every letter moves.', textAlign: 'center', delay: 70 },
  TextType: { text: ['Make something memorable.', 'Explore a new perspective.', 'Keep the idea moving.'], typingSpeed: 65, deletingSpeed: 35 },
  TrueFocus: { sentence: 'Find Your Focus', borderColor: '#f0bc7d' },
  TechText: { text: 'ATLAS', fontSize: 110 },
  StrokeText: { text: 'CREATE', fontSize: 100 },
  SplitFlapText: { words: ['STAY CURIOUS', 'KEEP MAKING', 'EXPLORE MORE'], fontSize: 34, padTo: 12, gap: 3 },
  TextLoop: { text: 'CREATIVE CODE', fontSize: 40 },
  WarpText: { text: 'Make waves', fontSize: 'clamp(48px, 9vw, 110px)' },
};

// Empty children must be populated so these wrappers animate real content.
const wrappers = new Set(['AnimatedContent', 'FadeContent', 'BorderGlow', 'ElectricBorder', 'GlareHover', 'PixelCard', 'SpotlightCard']);
const textChildren = new Set(['FuzzyText', 'GlitchText', 'GradientText', 'ScrambledText']);
const pointerEffects = new Set(['BlobCursor', 'Crosshair', 'GhostCursor', 'GlowCursor', 'Ribbons', 'SplashCursor', 'SwarmCursor', 'TargetCursor', 'TextCursor', 'PixelTrail', 'CursorGrid', 'DodgeField']);
const fillEffects = new Set([
  'AcidSquares', 'AeroShards', 'Antigravity', 'Aurora', 'Balatro', 'Ballpit', 'Beams', 'CRTWarp', 'ColorBends', 'CrystalizedBall',
  'Cubes', 'DarkVeil', 'Dither', 'DotField', 'DotGrid', 'ElasticMesh', 'EvilEye', 'FaultyTerminal', 'Ferrofluid', 'FloatingLines',
  'FluidGlass', 'FluxLines', 'Galaxy', 'GhostFibers', 'GradientASCII', 'GradientBlinds', 'GradientWaves', 'Grainient', 'GridScan',
  'HoloMosaic', 'Hyperspeed', 'Iridescence', 'LaserFlow', 'LetterGlitch', 'LightPillar', 'LightRays', 'LightTunnel', 'Lightfall', 'Lightning',
  'LineWaves', 'LiquidChrome', 'LiquidEther', 'MagicRings', 'MagnetLines', 'MetaBalls', 'MicroSlats', 'MoltenMetal', 'Noise', 'Orb',
  'ParticleText', 'Particles', 'PatternWaves', 'PixelBlast', 'PixelSnow', 'Plasma', 'PlasmaWave', 'Prism', 'PrismaticBurst', 'Radar',
  'RippleGrid', 'Scanner', 'ShapeBlur', 'ShapeGrid', 'ShapeWaves', 'SideRays', 'Silk', 'SlicedWaves', 'SoftAurora', 'Strands',
  'Threads', 'Topography', 'Waves', 'WebThreads',
]);

export function getReactBitsConfig(name: string, module: any): PreviewConfig {
  const base: PreviewConfig = { style: stage, dark: true };
  const config = (props: Record<string, any>, children?: React.ReactNode, style?: React.CSSProperties): PreviewConfig => ({ ...base, props, children, ...(style ? { style: { ...stage, ...style } } : {}) });

  if (textProps[name]) return config({ ...textProps[name], style: { ...textStyle, ...(textProps[name].style || {}) } }, undefined, textStyle);
  if (textChildren.has(name)) return config({ style: textStyle, fontSize: 'clamp(36px, 7vw, 90px)' }, name === 'FuzzyText' ? 'STAY CURIOUS' : 'Follow the idea');
  if (wrappers.has(name)) return config(
    { style: { maxWidth: '100%' }, ...(name === 'GlareHover' ? { width: 290, height: 290 } : {}), ...(name === 'AnimatedContent' || name === 'FadeContent' ? { trigger: 'mount' } : {}) },
    <Editorial compact={name === 'PixelCard'} />,
  );
  if (pointerEffects.has(name)) return { ...base, style: { ...stage, padding: 0 }, render: Component => <PointerScene Component={Component} name={name} /> };
  if (name === 'ScrollFloat' || name === 'ScrollReveal') return { ...base, style: { ...stage, padding: 0 }, render: Component => <ScrollTextScene Component={Component} name={name} /> };
  if (name === 'Counter') return { ...base, render: Component => <NumericScene Component={Component} /> };
  if (name === 'RefineFrame') return { ...base, render: Component => <RefineScene Component={Component} /> };
  if (name === 'SwipeToast') return { ...base, render: Component => <ToastScene Component={Component} /> };
  if (name === 'GradualBlur') return { ...base, render: Component => <BlurScene Component={Component} /> };

  switch (name) {
    case 'AccordionGallery': return config({ items: imageItems.map((x, i) => ({ ...x, label: titles[i], link: '#' })), height: 380 }, undefined, { padding: 16 });
    case 'BounceCards': return config({ images: art.slice(0, 5), containerWidth: 520, containerHeight: 360, cardSize: 180, spread: 76 });
    case 'CardSwap': return config({ items: imageItems.slice(0, 4), width: 320, height: 245, cardDistance: 40, verticalDistance: 44, visibleCards: 3 });
    case 'ChromaGrid': return config({ items: imageItems.map((x, i) => ({ ...x, subtitle: 'Field studies', accent: accents[i] })), minCardWidth: 120, columns: 3, gap: 10 }, undefined, { padding: 20, height: 560 });
    case 'CircularCarousel': return config({ items: srcItems, cardWidth: 160, gap: 20, captions: true }, undefined, { padding: 0 });
    case 'CircularGallery': return config({ items: imageItems.map((x, i) => ({ ...x, text: titles[i] })), font: 'bold 28px system-ui', style: full }, undefined, { padding: 0 });
    case 'DecayCard': return config({ image: art[0], width: 280, height: 350 });
    case 'DepthCarousel': return config({ items: imageItems, cardWidth: 240, cardHeight: 320, spread: 65, depth: 160, showControls: true });
    case 'DitherVeil': return config({ src: art[1], style: full }, undefined, { padding: 0 });
    case 'DomeGallery': return config({ images: srcItems, fit: .7, minRadius: 360, style: full }, undefined, { padding: 0 });
    case 'DriftWall': return config({ items: Array.from({ length: 18 }, (_, i) => ({ ...imageItems[i % 6], title: titles[i % 6] })), tileWidth: 180, tileHeight: 120, columns: 5, style: full }, undefined, { padding: 0 });
    case 'FlexCarousel': return config({ items: srcItems, style: full }, undefined, { padding: 0 });
    case 'MorphSlider': return config({ items: imageItems.map((x, i) => ({ ...x, caption: titles[i] })), style: full }, undefined, { padding: 0 });
    case 'HalftoneReveal': return config({ src: art[0], style: full }, undefined, { padding: 0 });
    case 'RippleDistortion': return config({ src: art[1], style: full }, undefined, { padding: 0 });
    case 'Stack': return config({ cards: art.slice(0, 4).map((src, i) => <img key={src} src={src} alt={titles[i]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />), style: { width: 280, height: 350 } });
    case 'Dock': return config({ items: [
      { icon: <Home size={23} />, label: 'Home', active: true }, { icon: <Image size={23} />, label: 'Gallery' },
      { icon: <Layers size={23} />, label: 'Layers', badge: 3 }, { icon: <Palette size={23} />, label: 'Palette' },
      { icon: <Bookmark size={23} />, label: 'Saved', menu: [{ label: 'Field studies' }, { label: 'Motion notes' }] },
    ] });
    case 'FlowingMenu': return config({ items: imageItems.slice(0, 4).map((x, i) => ({ text: titles[i], image: x.image, link: '#', meta: `0${i + 1}` })), style: { width: '100%', minHeight: 380 } }, undefined, { padding: 0 });
    case 'FlyingPosters': return config({ items: art, planeWidth: 230, planeHeight: 300, style: full }, undefined, { padding: 0 });
    case 'GlassIcons': return config({ items: [
      { icon: <Home size={25} />, color: 'blue', label: 'Home' }, { icon: <Image size={25} />, color: 'purple', label: 'Gallery' },
      { icon: <Bookmark size={25} />, color: 'orange', label: 'Saved' }, { icon: <Palette size={25} />, color: 'green', label: 'Palette' },
    ] });
    case 'GridDistortion': return config({ imageSrc: art[2], style: full }, undefined, { padding: 0 });
    case 'GridMotion': return config({ items: [...srcItems, 'CREATE', ...srcItems, 'EXPLORE'], style: full }, undefined, { padding: 0 });
    case 'ImageTrail': return config({ items: art, size: 160, style: full }, undefined, { padding: 0 });
    case 'InfiniteMenu': return config({ items: imageItems.map((x, i) => ({ ...x, description: 'Drag to explore', link: '#' })), style: full }, undefined, { padding: 0 });
    case 'InfiniteSpiral': return config({ items: srcItems, style: full }, undefined, { padding: 0 });
    case 'LogoLoop': return config({ logos: [
      { node: <span style={{ fontSize: 30, fontWeight: 750, display: 'flex', alignItems: 'center', gap: 10 }}><Compass />Atlas</span>, title: 'Atlas' },
      { node: <span style={{ fontSize: 30, fontWeight: 750, display: 'flex', alignItems: 'center', gap: 10 }}><Layers />Layers</span>, title: 'Layers' },
      { node: <span style={{ fontSize: 30, fontWeight: 750, display: 'flex', alignItems: 'center', gap: 10 }}><Sparkles />Studio</span>, title: 'Studio' },
      { node: <span style={{ fontSize: 30, fontWeight: 750, display: 'flex', alignItems: 'center', gap: 10 }}><Palette />Palette</span>, title: 'Palette' },
    ], logoHeight: 40, gap: 58, width: '100%', speed: 90 });
    case 'Masonry': return config({ items: art.map((img, i) => ({ id: `atlas-${i}`, img, width: 1200, height: 800, title: titles[i] })), columns: 3 }, undefined, { display: 'block', padding: 16, height: 560, overflowY: 'auto' });
    case 'OrbitImages': return config({ images: srcItems, itemSize: 130, baseWidth: 1000, radiusX: 390, radiusY: 180, height: 430, centerContent: <strong style={{ fontSize: 46, letterSpacing: '-.05em' }}>ATLAS</strong> }, undefined, { padding: 0 });
    case 'RubberSegment': return config({ items: [{ value: 'all', label: 'All' }, { value: 'design', label: 'Design' }, { value: 'motion', label: 'Motion' }] });
    case 'Shredder': return config({ items: [{ id: 'note-a', title: 'A first idea', subtitle: 'Field note / 01' }, { id: 'note-b', title: 'A different perspective', subtitle: 'Field note / 02' }, { id: 'note-c', title: 'Keep exploring', subtitle: 'Field note / 03' }],
      renderItem: (item: any) => <article style={{ padding: '18px 22px', width: 280, maxWidth: '100%', background: '#eae1cf', color: '#283c35', borderRadius: 12 }}><FileText size={21} /><h3>{item.title}</h3><small>{item.subtitle}</small></article> });
    case 'StaggeredMenu': return config({ items: [{ label: 'Explore', link: '#', ariaLabel: 'Explore' }, { label: 'Studio', link: '#', ariaLabel: 'Studio' }, { label: 'Collection', link: '#', ariaLabel: 'Collection' }], logoUrl: '/samples/logo.svg', isFixed: false }, undefined, { padding: 0, display: 'block' });
    case 'FlipCard': return config({ front: <CardFace />, back: <CardFace back />, width: 270, height: 360 });
    case 'GlassSurface': return { ...base, render: Component => <GlassScene Component={Component} /> };
    case 'Magnet': return config({}, <button type="button" style={{ ...buttonStyle, padding: '22px 34px' }}>Follow the idea<ArrowUpRight size={20} /></button>);
    case 'StarBorder': return config({ as: 'button', color: '#eeb879' }, <>Start exploring <ArrowUpRight size={18} /></>);
    case 'ClickSpark': return config({ sparkColor: '#ffc880', sparkCount: 12, sparkSize: 14, style: { width: '100%', height: 400, display: 'grid', placeItems: 'center' } }, <button type="button" style={buttonStyle}>Click for a spark<Sparkles size={18} /></button>);
    case 'HoloCard': return config({ image: '/samples/portrait.svg', backImage: '/samples/card-back.svg', alt: 'Atlas creative studio holographic card', width: 265 });
    case 'MaskedHeading': return config({ src: art[0], text: 'A NEW PERSPECTIVE', textScale: .13, style: { width: '100%', minHeight: 320 } });
    case 'MetallicPaint': return config({ text: 'ATLAS', style: full }, undefined, { padding: 0 });
    case 'ModelViewer': return config({ url: '/samples/sculpture.glb', environment: 'none', width: 400, height: 420 });
    case 'PaperCrumple': return config({ src: art[0], backSrc: art[2], width: 270, height: 350, sceneHeight: 440 }, undefined, { padding: 0 });
    case 'PixelSwap':
    case 'PixelTransition': return config({ firstContent: <Photo />, secondContent: <Photo index={1} />, style: { width: 360, maxWidth: '100%', height: 280 } });
    case 'ScrollExpand': return config({ src: art[0], useWindowScroll: false, style: { width: '100%', height: 480 } }, <strong style={{ fontSize: 48, color: '#fff4dd' }}>Expand the horizon.</strong>, { padding: 0 });
    case 'ScrollStack': {
      const Item = module.ScrollStackItem;
      return config({ useWindowScroll: false }, art.slice(0, 4).map((src, i) => <Item key={src} style={{ background: '#1e3938', padding: 0, overflow: 'hidden' }}><div style={{ position: 'relative', height: '100%', minHeight: 260 }}><Photo index={i} /><h3 style={{ position: 'absolute', left: 28, bottom: 24, fontSize: 36, color: '#fff4dd' }}>{titles[i]}</h3></div></Item>), { padding: 0 });
    }
    case 'ScrollVelocity': return config({ texts: ['Creative code', 'A new perspective'], velocity: 50, fontSize: 64, fontWeight: 800, className: 'atlas-large-text' });
    case 'Stepper': {
      const Step = module.Step;
      return config({ initialStep: 1 }, ['Discover', 'Compose', 'Create'].map((label, i) => <Step key={label}><div style={{ padding: '18px 0', minHeight: 140 }}><Compass size={30} color={accents[i]} /><h3 style={{ fontSize: 28 }}>{label}</h3><p style={{ color: '#a3aaa8' }}>{['Find an effect that catches your eye.', 'Adjust its rhythm, color and movement.', 'Bring a new idea into your project.'][i]}</p></div></Step>));
    }
    case 'StickerPeel': return config({ imageSrc: '/samples/sticker.svg', width: 230 });
    case 'SwipeRow': return config({ style: { width: 380, maxWidth: '100%' } }, <div style={{ display: 'flex', alignItems: 'center', gap: 15, padding: '14px 22px' }}><FileText size={22} /><div><strong>Field notes</strong><div style={{ fontSize: 12, color: '#9ea8a1' }}>Swipe left to archive</div></div></div>);
    case 'TearTicket': return config({ width: 460, height: 240, stubSize: 135, image: art[0], imageAlt: 'Ember landscape', children: undefined, stub: <div style={{ padding: '30px 15px', textAlign: 'center' }}><Compass size={26} /><p style={{ fontSize: 11, letterSpacing: '.18em' }}>ADMIT ONE</p><strong style={{ fontSize: 28 }}>001</strong></div> }, <div style={{ padding: '30px 24px' }}><small>ATLAS / FIELD TRIP</small><h3 style={{ fontSize: 28 }}>A new<br />perspective.</h3><small>20 NOV · STUDIO 01</small></div>);
    case 'TiltedCard': return config({ imageSrc: art[0], altText: 'Ember landscape', captionText: 'Ember / field study 01', containerHeight: '360px', containerWidth: '320px', imageHeight: '340px', imageWidth: '280px', backContent: <CardFace back /> });
    case 'WarmTooltip': return config({ content: 'Save this field study', shortcut: 'S', showFuse: true }, <button type="button" style={buttonStyle}><Bookmark size={18} />Save to collection</button>);
    case 'TextPressure': return config({ text: 'ATLAS', fontFamily: 'Atlas Variable', fontUrl: '/samples/atlas-font.css', minFontSize: 48 }, undefined, { padding: '40px 20px' });
    case 'Lanyard': return config({ frontImage: '/samples/portrait.svg', backImage: '/samples/card-back.svg', style: full }, undefined, { padding: 0 });
    case 'ProfileCard': return config({ avatarUrl: '/samples/portrait.svg', miniAvatarUrl: '/samples/portrait.svg', name: 'Alex Morgan', title: 'Creative developer', handle: 'atlas.studio' });
    case 'ReflectiveCard': return config({ webcam: false, name: 'Alex Morgan', role: 'Creative Developer', width: 290, height: 410 });
    case 'VoicePill': return config({ reactive: 'simulated' });
    case 'BubbleMenu': return config({ logo: <img src="/samples/logo.svg" alt="Atlas" width={120} height={32} />, useFixedPosition: false }, undefined, { display: 'block', padding: 0 });
    case 'CardNav': return config({ logo: '/samples/logo.svg' }, undefined, { display: 'block', padding: 20 });
    case 'PillNav': return config({ logo: '/samples/logo.svg' }, undefined, { display: 'grid', padding: 20 });
    case 'Folder': return config({ items: imageItems.slice(0, 3) });
    case 'FlyingButton': return config({}, <>Launch idea <ArrowUpRight size={17} /></>);
    case 'HoldButton': return config({}, 'Hold to archive');
    case 'SpecularButton': return config({}, <>Start exploring <ArrowUpRight size={18} /></>);
    case 'SlingButton': return config({}, <ArrowUpRight size={25} />);
    case 'MagicBento': return config({}, undefined, { display: 'block', height: 620, overflowY: 'auto', padding: 18 });
    case 'AnimatedList': return config({ items: ['Explore a new direction', 'Shape the idea', 'Add a little motion', 'Keep the useful details', 'Make something memorable'], maxHeight: 370, width: 380 });
  }

  if (fillEffects.has(name)) return config({ style: full, ...(name === 'GridScan' ? { enableWebcam: false, enableGyro: false } : {}) }, undefined, { padding: 0 });
  return base;
}
