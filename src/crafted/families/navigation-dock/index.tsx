import { useRef, useState } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

type IconName = 'studio' | 'assets' | 'timeline' | 'publish' | 'settings' | 'close';

function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, React.ReactNode> = {
    studio: <><rect x="4" y="4" width="6.5" height="6.5" /><rect x="13.5" y="4" width="6.5" height="6.5" /><rect x="4" y="13.5" width="6.5" height="6.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" /></>,
    assets: <><rect x="3" y="4.5" width="18" height="15" rx="1" /><circle cx="8.4" cy="9.6" r="1.6" /><path d="m3 17 5.5-5 4.3 3.9 3.4-3.1L21 17" /></>,
    timeline: <><circle cx="12" cy="12" r="8" /><path d="M12 7.2V12l3.2 2" /></>,
    publish: <><path d="M12 19V5M6.2 10.8 12 5l5.8 5.8" /><path d="M5 20h14" /></>,
    settings: <><path d="M4 7h7M16 7h4M4 17h4M13 17h7" /><circle cx="13.5" cy="7" r="2.2" /><circle cx="10.5" cy="17" r="2.2" /></>,
    close: <path d="m6 6 12 12M18 6 6 18" />,
  };
  return (
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

const APPS: { id: string; label: string; hint: string; icon: IconName }[] = [
  { id: 'studio', label: '工作台', hint: '今日 3 项待办', icon: 'studio' },
  { id: 'assets', label: '素材库', hint: '1,284 个文件', icon: 'assets' },
  { id: 'timeline', label: '时间线', hint: '草稿 02:14', icon: 'timeline' },
  { id: 'publish', label: '发布', hint: '2 条待审', icon: 'publish' },
  { id: 'settings', label: '设置', hint: '偏好与账户', icon: 'settings' },
];

const STACK = [
  { name: '石桥晨雾', meta: '4K · 2.1 GB', tone: 'linear-gradient(135deg, color-mix(in srgb, var(--c-accent) 55%, var(--c-bg-2)), var(--c-bg))' },
  { name: '檐下蓝布', meta: '4K · 1.4 GB', tone: 'linear-gradient(150deg, color-mix(in srgb, var(--c-fg) 30%, var(--c-bg-2)), var(--c-bg))' },
  { name: '早市青团', meta: '2.7K · 860 MB', tone: 'linear-gradient(120deg, color-mix(in srgb, var(--c-accent) 24%, var(--c-surface)), var(--c-bg-2))' },
  { name: '船坞黄昏', meta: '4K · 3.0 GB', tone: 'linear-gradient(160deg, color-mix(in srgb, var(--c-fg) 22%, var(--c-surface)), var(--c-bg))' },
];

const MOBILE = {
  today: {
    title: '今天',
    items: [
      { name: '石桥晨雾', meta: '待剪辑 · 4K' },
      { name: '檐下蓝布', meta: '已标记 · 00:42' },
      { name: '早市青团', meta: '待审 · 3 条' },
    ],
  },
  assets: {
    title: '素材库',
    items: [
      { name: '采风 · 3 月批次', meta: '1,284 个文件' },
      { name: '参考影像', meta: '36 张' },
      { name: '声音素材', meta: '18 段环境声' },
    ],
  },
  timeline: {
    title: '时间线',
    items: [
      { name: '草稿 02', meta: '02:14 · 已保存' },
      { name: '春分短片', meta: '00:58 · 导出中' },
      { name: '未命名序列', meta: '00:00' },
    ],
  },
  profile: {
    title: '我的',
    items: [
      { name: '林砚', meta: '编辑 · 空间 68%' },
      { name: '同步设备', meta: '2 台在线' },
      { name: '回收站', meta: '12 项' },
    ],
  },
} as const;

type MobileKey = keyof typeof MOBILE;

export default function Dock({ variant, tone, reduced, seed }: CraftedProps) {
  const [active, setActive] = useState('studio');
  const [hover, setHover] = useState(-1);
  const [scales, setScales] = useState<number[]>([]);
  const [stackOpen, setStackOpen] = useState(variant === 'stack');
  const [asset, setAsset] = useState(0);
  const [mobileTab, setMobileTab] = useState<MobileKey>('today');
  const dockRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const isMagnify = variant === 'magnification';

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isMagnify || reduced) return;
    const next = APPS.map((_, index) => {
      const el = itemRefs.current[index];
      if (!el) return 1;
      const rect = el.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const distance = Math.abs(event.clientX - center);
      return 1 + 0.52 * Math.exp(-((distance / 82) ** 2));
    });
    setScales(next);
  };

  const select = (id: string) => {
    setActive(id);
    if (variant === 'stack' && id === 'assets') setStackOpen((value) => !value);
  };

  const activeApp = APPS.find((app) => app.id === active) || APPS[0];
  const current = MOBILE[mobileTab];

  return (
    <div className={styles.root} data-variant={variant} data-tone={tone} data-reduced={reduced ? 'true' : undefined}>
      <div className={styles.meta}>
        <span>导航 · 停靠栏</span>
        <span>{String(seed).padStart(2, '0')} · 采风工作区</span>
      </div>

      {variant === 'mobile' ? (
        <div className={styles.phone}>
          <div className={styles.phoneTop}>
            <span>9:41</span>
            <span className={styles.phoneTitle}>山海采风</span>
            <span className={styles.signal} aria-hidden="true">▮▮</span>
          </div>
          <div className={styles.phoneBody}>
            <p className={styles.eyebrow}>3 月 21 日 · 多云</p>
            <h1>{current.title}</h1>
            <ul className={styles.phoneList}>
              {current.items.map((item, index) => (
                <li key={item.name}>
                  <span className={styles.phoneIndex}>{String(index + 1).padStart(2, '0')}</span>
                  <span className={styles.phoneName}>{item.name}</span>
                  <span className={styles.phoneMeta}>{item.meta}</span>
                </li>
              ))}
            </ul>
            <p className={styles.phoneNote}>今天的光偏冷，拍石桥记得带灰镜。</p>
          </div>
          <nav className={styles.tabbar} aria-label="移动端导航">
            {(Object.keys(MOBILE) as MobileKey[]).map((key) => (
              <button
                key={key}
                type="button"
                className={styles.tab}
                aria-selected={mobileTab === key}
                onClick={() => setMobileTab(key)}
              >
                <Icon name={key === 'today' ? 'studio' : key === 'assets' ? 'assets' : key === 'timeline' ? 'timeline' : 'settings'} />
                <span>{MOBILE[key].title}</span>
              </button>
            ))}
          </nav>
        </div>
      ) : (
        <div className={styles.desktop}>
          <div className={styles.window}>
            <header className={styles.windowBar}>
              <span className={styles.lights} aria-hidden="true"><i /><i /><i /></span>
              <span className={styles.windowTitle}>采风 · 素材台</span>
              <span className={styles.windowMeta}>{activeApp.label} · 03.21</span>
            </header>
            <div className={styles.screen}>
              <div className={styles.screenMain}>
                <p className={styles.eyebrow}>今日工作台</p>
                <h1>把散落的素材<br />收回同一条时间线</h1>
                <p className={styles.screenNote}>
                  12 段素材已同步，3 条等待确认。先挑出石桥的晨雾，再决定片头用哪一版环境声。
                </p>
                <div className={styles.tags}>
                  <span>4K / 25fps</span>
                  <span>环境声 × 18</span>
                </div>
              </div>
              <div className={styles.thumbs} aria-hidden="true">
                {STACK.slice(0, 3).map((item, index) => (
                  <div
                    key={item.name}
                    className={styles.thumb}
                    style={{ background: item.tone, animationDelay: index * 90 + 'ms' }}
                  >
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            className={styles.dockZone}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setStackOpen(false);
            }}
          >
            {stackOpen && variant === 'stack' ? (
              <div className={styles.stack} role="group" aria-label="素材库">
                <div className={styles.stackHead}>
                  <span>素材库 / 最近</span>
                  <button type="button" className={styles.stackClose} onClick={() => setStackOpen(false)} aria-label="关闭素材库">
                    <Icon name="close" />
                  </button>
                </div>
                <div className={styles.stackGrid}>
                  {STACK.map((item, index) => (
                    <button
                      key={item.name}
                      type="button"
                      className={styles.stackItem}
                      data-active={index === asset ? 'true' : undefined}
                      onClick={() => setAsset(index)}
                    >
                      <span className={styles.stackThumb} style={{ background: item.tone }} />
                      <span className={styles.stackName}>{item.name}</span>
                      <span className={styles.stackMeta}>{item.meta}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div
              className={styles.dock}
              ref={dockRef}
              role="toolbar"
              aria-label="应用停靠栏"
              onPointerMove={onMove}
              onPointerLeave={() => {
                setScales([]);
                setHover(-1);
              }}
            >
              {APPS.map((app, index) => {
                const scale = isMagnify && scales[index] ? scales[index] : 1;
                return (
                  <button
                    key={app.id}
                    ref={(node) => { itemRefs.current[index] = node; }}
                    type="button"
                    className={styles.dockItem}
                    aria-label={app.label}
                    aria-pressed={active === app.id}
                    data-active={active === app.id ? 'true' : undefined}
                    data-hover={hover === index ? 'true' : undefined}
                    style={{ transform: 'translateY(' + (-(scale - 1) * 10).toFixed(2) + 'px) scale(' + scale.toFixed(3) + ')' }}
                    onPointerEnter={() => setHover(index)}
                    onFocus={() => setHover(index)}
                    onBlur={() => setHover(-1)}
                    onClick={() => select(app.id)}
                  >
                    <span className={styles.iconWrap}><Icon name={app.icon} /></span>
                    {variant === 'labels' ? <span className={styles.dockLabel}>{app.label}</span> : null}
                    <span className={styles.tip}>{app.label}<em>{app.hint}</em></span>
                    <span className={styles.dot} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            <p className={styles.hint}>
              {variant === 'magnification' ? '指针靠近时图标抬起，点击仍然是一次明确的切换。' : '悬停查看名称与状态，点击切换当前应用。'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
