import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type { CraftedProps } from '../../types';
import { usePointer } from '../../hooks';
import styles from './index.module.css';
import mistArt from '../../../assets/showcase/hero-mist.webp';
import riverArt from '../../../assets/showcase/hero-river.webp';
import peakArt from '../../../assets/showcase/hero-peak.webp';

const NAV = ['方法', '案例', '关于'];
const SLOGANS = [
  '给还在打磨的人，一间安静的工作室。',
  '不追热点，只把每件小事做完整。',
  '让想法先站稳，再被更多人看见。',
];
const ART = [mistArt, riverArt, peakArt];
const WORKS = [
  { title: '雾中取景', meta: '视觉研究 · 2026 春', cls: 'artMist' },
  { title: '沿溪而行', meta: '行走档案 · 12 期', cls: 'artRiver' },
  { title: '山顶来信', meta: '来信选集 · 48 封', cls: 'artPeak' },
];
const QUOTES = ['慢一点，才看得见细节。', '把每一次修改，都当成一次对话。', '作品会替你说完剩下的话。'];

function Shell({ children, variant }: { children: ReactNode; variant: string }) {
  return (
    <div className={styles.root} data-variant={variant}>
      <header className={styles.nav}>
        <span className={styles.brand}>
          <i aria-hidden="true" />山径 <em>SHANJING</em>
        </span>
        <nav className={styles.links} aria-label="主导航">
          {NAV.map((item) => (
            <button key={item} type="button" className={styles.navLink}>{item}</button>
          ))}
        </nav>
        <button type="button" className={styles.navCta}>进入工作室</button>
      </header>
      {children}
      <footer className={styles.foot}>
        <span>独立设计与写作工作室 · 杭州</span>
        <span className={styles.footMeta}>SINCE 2019 / 08</span>
      </footer>
    </div>
  );
}

function TypeHero({ reduced, pointer }: {
  reduced: boolean;
  pointer: { x: number; y: number; active: boolean };
}) {
  const [slogan, setSlogan] = useState(0);
  const [saved, setSaved] = useState(false);
  const headline = '把复杂的事，说成一句人话。';
  return (
    <main className={styles.main}>
      <div className={styles.eyebrow}><span>首屏 / 01</span><span>字体作为结构</span></div>
      <h1 className={styles.typeTitle} aria-label={headline}>
        {[...headline].map((char, index) => {
          const lift = pointer.active && !reduced
            ? Math.max(0, 1 - Math.abs(pointer.x - (index + 1) / headline.length) * 4) * -14
            : 0;
          return (
            <span
              key={char + index}
              aria-hidden="true"
              className={char === '，' || char === '。' ? styles.punct : undefined}
              style={{ transform: 'translateY(' + lift + 'px)' }}
            >
              {char}
            </span>
          );
        })}
      </h1>
      <div className={styles.typeRow}>
        <p key={slogan} className={styles.slogan}>{SLOGANS[slogan]}</p>
        <button type="button" className={styles.ghost} onClick={() => setSlogan((v) => (v + 1) % SLOGANS.length)}>
          换一句 <span aria-hidden="true">↻</span>
        </button>
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={() => setSaved(true)}>
          {saved ? '已加入阅读清单' : '开始阅读'}
        </button>
        <button type="button" className={styles.textLink}>看看作品 <span aria-hidden="true">→</span></button>
      </div>
      <div className={styles.stats}>
        <span><b>12</b> 个长期专题</span><span><b>48</b> 位合作者</span><span><b>每周</b> 五更新</span>
      </div>
    </main>
  );
}

function OrbHero({ reduced }: { reduced: boolean }) {
  const { ref, pointer } = usePointer<HTMLDivElement>();
  const [spinning, setSpinning] = useState(!reduced);
  useEffect(() => setSpinning(!reduced), [reduced]);
  const tilt = pointer.active && !reduced
    ? { transform: 'rotateX(' + (0.5 - pointer.y) * 18 + 'deg) rotateY(' + (pointer.x - 0.5) * 24 + 'deg)' }
    : undefined;
  return (
    <main className={[styles.main, styles.orbMain].join(' ')}>
      <div className={styles.orbCopy}>
        <div className={styles.eyebrow}><span>首屏 / 02</span><span>一颗球体的目录</span></div>
        <h1 className={styles.display}>一颗安静的球，<br />装下整个目录。</h1>
        <p className={styles.lead}>128 件作品按年份绕行。靠近、转动、停住，像翻一本没有页码的书。</p>
        <button type="button" className={styles.primary} onClick={() => setSpinning((v) => !v)}>
          {spinning ? '暂停转动' : '继续转动'}
        </button>
      </div>
      <div className={styles.orbZone} ref={ref}>
        <div className={[styles.orb, spinning && !reduced ? styles.spinning : ''].join(' ')} style={tilt} aria-hidden="true">
          <i className={styles.ringA} /><i className={styles.ringB} /><i className={styles.ringC} />
          <span className={styles.core} />
          <span className={styles.orbChip} data-pos="a">2019 · 起点</span>
          <span className={styles.orbChip} data-pos="b">2023 · 山脊</span>
          <span className={styles.orbChip} data-pos="c">2026 · 此刻</span>
        </div>
        <p className={styles.orbHint}>移动指针可倾斜视角 · 按钮控制自转</p>
      </div>
    </main>
  );
}

function SplitHero({ reduced }: { reduced: boolean }) {
  const [value, setValue] = useState(52);
  const [picked, setPicked] = useState<'draft' | 'final' | null>(null);
  return (
    <main className={styles.main}>
      <div className={styles.eyebrow}><span>首屏 / 03</span><span>同一段话的两种时间</span></div>
      <div className={styles.splitHead}>
        <h1 className={styles.display}>慢，是<br />另一种快。</h1>
        <p className={styles.lead}>拖住中间的分隔线，看一段文字从草稿走到定稿。所有修改都留在原地。</p>
      </div>
      <div className={styles.compare} style={{ '--split': value + '%' } as CSSProperties}>
        <div className={styles.compareSide} data-side="draft">
          <span className={styles.compareTag}>草稿 · 第 4 版</span>
          <p>山里的路不好走。我们想做一个能让人慢下来的地方，可能是一本册子，也可能是一次展览。</p>
        </div>
        <div className={styles.compareSide} data-side="final">
          <span className={styles.compareTag}>定稿 · 第 12 版</span>
          <p>山里的路不好走，所以我们把脚步放慢。做一本册子，或者一次展览，让抵达本身成为内容。</p>
        </div>
        <div className={styles.divider} aria-hidden="true"><span>⇄</span></div>
        <input
          className={styles.range}
          type="range"
          min={8}
          max={92}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          aria-label="比较草稿与定稿"
        />
      </div>
      <div className={styles.pickRow}>
        <button type="button" className={[styles.mini, picked === 'draft' ? styles.miniOn : ''].join(' ')} onClick={() => setPicked('draft')}>保留草稿</button>
        <button type="button" className={[styles.mini, picked === 'final' ? styles.miniOn : ''].join(' ')} onClick={() => setPicked('final')}>保留定稿</button>
        <p className={styles.status} role="status">{picked ? '已选中' + (picked === 'draft' ? '草稿' : '定稿') + '，继续拖动可继续比较。' : reduced ? '减少动态模式下，比较改用键盘左右键。' : '左右拖动滑块比较两版文字。'}</p>
      </div>
    </main>
  );
}

function GalleryHero({ reduced }: { reduced: boolean }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => {
    if (reduced || paused) return;
    timer.current = window.setInterval(() => setActive((v) => (v + 1) % WORKS.length), 3800);
    return () => { if (timer.current) window.clearInterval(timer.current); };
  }, [reduced, paused]);
  const work = WORKS[active];
  return (
    <main className={styles.main}>
      <div className={styles.eyebrow}><span>首屏 / 04</span><span>三座山，三种走法</span></div>
      <div className={styles.galleryHead}>
        <h1 className={styles.display}>先把山看见，<br />再决定怎么走。</h1>
        <p className={styles.lead}>从三个长期项目里各取一帧。点卡片或下方的圆点切换，鼠标停留会暂停。</p>
      </div>
      <div
        className={styles.deck}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {WORKS.map((item, index) => {
          const offset = (index - active + WORKS.length) % WORKS.length;
          return (
            <button
              key={item.title}
              type="button"
              className={[styles.deckCard, styles[item.cls], offset === 0 ? styles.deckActive : ''].join(' ')}
              data-offset={offset}
              style={{ '--art': 'url(' + ART[index] + ')' } as CSSProperties}
              onClick={() => setActive((v) => (v + 1) % WORKS.length)}
              aria-label={'查看作品：' + item.title}
            >
              <span className={styles.artNo}>0{index + 1}</span>
              <span className={styles.artTitle}>{item.title}</span>
              <span className={styles.artMeta}>{item.meta}</span>
            </button>
          );
        })}
        <div className={styles.deckInfo} aria-live="polite">
          <span>{work.title}</span><span>{work.meta}</span>
        </div>
      </div>
      <div className={styles.galleryNav}>
        <button type="button" className={styles.ghost} onClick={() => setActive((v) => (v - 1 + WORKS.length) % WORKS.length)}>← 上一件</button>
        <div className={styles.dots} role="tablist" aria-label="作品选择">
          {WORKS.map((item, index) => (
            <button
              key={item.title}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={item.title}
              className={index === active ? styles.dotOn : styles.dot}
              onClick={() => setActive(index)}
            />
          ))}
        </div>
        <button type="button" className={styles.ghost} onClick={() => setActive((v) => (v + 1) % WORKS.length)}>下一件 →</button>
      </div>
    </main>
  );
}

function MinimalHero() {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  return (
    <main className={[styles.main, styles.minimal].join(' ')}>
      <div className={styles.minRule} aria-hidden="true" />
      <div className={styles.eyebrow}><span>首屏 / 05</span><span>极简</span></div>
      <h1 className={styles.minimalTitle}>少一点，<br /><em>再少一点。</em></h1>
      <p className={styles.minimalLead}>山径只做三件事：<br />写清楚、做完整、留下来。</p>
      <div className={styles.minimalActions}>
        <button type="button" className={styles.minimalCta} onClick={() => setNote('已记下。我们会寄一封不着急的信。')}>预约一次散步 <span aria-hidden="true">↗</span></button>
        <button type="button" className={styles.minimalMore} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? '收起介绍' : '关于工作室'}
        </button>
      </div>
      <div className={[styles.minimalPanel, open ? styles.minimalPanelOpen : ''].join(' ')}>
        <p>{QUOTES[open ? 1 : 0]}</p>
        <p>两个人，一张长桌，十二个专题。我们不接急单，也不做没有名字的项目。</p>
      </div>
      <p className={styles.minimalNote} role="status">{note}</p>
      <span className={styles.minimalIndex}>01 — 05</span>
    </main>
  );
}

export default function Hero({ variant, tone, reduced, seed }: CraftedProps) {
  const { ref, pointer } = usePointer<HTMLDivElement>();
  return (
    <div ref={ref} data-tone={tone} data-seed={seed} className={styles.wrap}>
      <Shell variant={variant}>
        {variant === 'orb' ? <OrbHero reduced={reduced} /> : null}
        {variant === 'split' ? <SplitHero reduced={reduced} /> : null}
        {variant === 'gallery' ? <GalleryHero reduced={reduced} /> : null}
        {variant === 'minimal' ? <MinimalHero /> : null}
        {!['orb', 'split', 'gallery', 'minimal'].includes(variant) ? <TypeHero reduced={reduced} pointer={pointer} /> : null}
      </Shell>
    </div>
  );
}