import { useEffect, useRef, useState } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const SECTIONS = [
  { key: 'overview', label: '概览', count: '04', excerpt: '时间、预算与六段路线。' },
  { key: 'tasks', label: '待办', count: '07', excerpt: '出发前必须落定的七件事。' },
  { key: 'notes', label: '记录', count: '12', excerpt: '石桥、早市和潮气的现场笔记。' },
  { key: 'files', label: '资料', count: '03', excerpt: '路线图、联络表与参考图。' },
] as const;

type SectionKey = (typeof SECTIONS)[number]['key'];

function Panel({ section }: { section: SectionKey }) {
  const [checked, setChecked] = useState([true, false, false]);

  if (section === 'overview') {
    return (
      <div className={styles.panelInner}>
        <div className={styles.panelHead}>
          <h2>春季采风计划</h2>
          <span className={styles.tag}>进行中</span>
        </div>
        <p className={styles.lead}>
          把江南三月的湿度、石桥的磨损和早市的喧闹收进同一本册子。四月之前完成初稿。
        </p>
        <dl className={styles.stats}>
          <div><dt>目的地</dt><dd>06</dd></div>
          <div><dt>已访</dt><dd>04</dd></div>
          <div><dt>预算</dt><dd>¥8,200</dd></div>
          <div><dt>剩余</dt><dd>12 天</dd></div>
        </dl>
      </div>
    );
  }

  if (section === 'tasks') {
    const items = [
      { text: '联系同里民宿，确认 4 月 2 日入住', meta: '今天 · 18:00' },
      { text: '补拍西塘廊棚的晨雾段落', meta: '3 月 26 日' },
      { text: '整理胶片编号，与录音对齐', meta: '3 月 29 日' },
    ];
    return (
      <div className={styles.panelInner}>
        <div className={styles.panelHead}>
          <h2>本周待办</h2>
          <span className={styles.counter}>3 / 7</span>
        </div>
        <ul className={styles.tasks}>
          {items.map((item, index) => (
            <li key={item.text}>
              <button
                type="button"
                role="checkbox"
                aria-checked={checked[index]}
                className={checked[index] ? styles.taskDone : styles.task}
                onClick={() =>
                  setChecked((prev) => prev.map((value, i) => (i === index ? !value : value)))
                }
              >
                <span className={styles.box} aria-hidden="true" />
                <span className={styles.taskText}>{item.text}</span>
                <span className={styles.taskMeta}>{item.meta}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (section === 'notes') {
    return (
      <div className={styles.panelInner}>
        <div className={styles.panelHead}>
          <h2>现场记录</h2>
          <span className={styles.counter}>03.18 — 03.21</span>
        </div>
        <ul className={styles.notes}>
          <li>
            <span className={styles.noteMeta}>03.18 · 同里</span>
            <p>石桥的接缝里长着蕨，比照片更接近湿气。快门放慢到 1/15 秒。</p>
          </li>
          <li>
            <span className={styles.noteMeta}>03.20 · 西塘</span>
            <p>早市六点开，蒸汽先于叫卖声到达。录了三分钟环境声。</p>
          </li>
        </ul>
      </div>
    );
  }

  return (
    <div className={styles.panelInner}>
      <div className={styles.panelHead}>
        <h2>资料夹</h2>
        <span className={styles.counter}>共 3 项</span>
      </div>
      <ul className={styles.files}>
        <li><span className={styles.ext}>PDF</span><span>江南采风路线图</span><em>2.4 MB</em></li>
        <li><span className={styles.ext}>XLS</span><span>民宿与联络人清单</span><em>86 KB</em></li>
        <li><span className={styles.ext}>ZIP</span><span>参考影像 · 36 张</span><em>18.7 MB</em></li>
      </ul>
    </div>
  );
}

export default function Tabs({ variant, tone, reduced, seed }: CraftedProps) {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [ink, setInk] = useState({ left: 0, top: 0, width: 0, height: 0 });
  const isVertical = variant === 'vertical';

  useEffect(() => {
    const measure = () => {
      const button = tabRefs.current[active];
      if (!button) return;
      if (isVertical) {
        setInk({ left: 0, top: button.offsetTop + 8, width: 2, height: Math.max(0, button.offsetHeight - 16) });
      } else if (variant === 'underline') {
        setInk({ left: button.offsetLeft, top: button.offsetTop + button.offsetHeight - 2, width: button.offsetWidth, height: 2 });
      } else {
        setInk({ left: button.offsetLeft, top: button.offsetTop, width: button.offsetWidth, height: button.offsetHeight });
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (listRef.current) observer.observe(listRef.current);
    return () => observer.disconnect();
  }, [active, variant, isVertical]);

  const move = (delta: number) => {
    const next = (active + delta + SECTIONS.length) % SECTIONS.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActive(0);
      tabRefs.current[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      const last = SECTIONS.length - 1;
      setActive(last);
      tabRefs.current[last]?.focus();
    }
  };

  const onMagnet = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (variant !== 'magnetic' || reduced) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', (event.clientX - rect.left).toFixed(1) + 'px');
    event.currentTarget.style.setProperty('--my', (event.clientY - rect.top).toFixed(1) + 'px');
  };

  return (
    <div className={styles.root} data-variant={variant} data-tone={tone}>
      <div className={styles.meta}>
        <span>导航 · 标签页</span>
        <span>{String(seed).padStart(2, '0')} · 项目周报 06</span>
      </div>

      <div className={styles.shell}>
        <header className={styles.head}>
          <div>
            <p className={styles.eyebrow}>PROJECT / 采风档案</p>
            <h1>春季采风计划</h1>
          </div>
          <div className={styles.stamp}>
            <span>2024</span>
            <span>03 / 21</span>
          </div>
        </header>

        <div className={styles.layout} data-vertical={isVertical ? 'true' : undefined}>
          <div
            role="tablist"
            aria-label="采风档案分区"
            aria-orientation={isVertical ? 'vertical' : 'horizontal'}
            className={styles.tablist}
            ref={listRef}
          >
            {variant === 'underline' || variant === 'pill' || isVertical ? (
              <span
                className={styles.ink}
                aria-hidden="true"
                style={{ left: ink.left, top: ink.top, width: ink.width, height: ink.height }}
              />
            ) : null}
            {SECTIONS.map((section, index) => (
              <button
                key={section.key}
                ref={(node) => { tabRefs.current[index] = node; }}
                type="button"
                role="tab"
                id={'tab-' + section.key}
                aria-selected={index === active}
                aria-controls={'panel-' + section.key}
                tabIndex={index === active ? 0 : -1}
                className={styles.tab}
                onClick={() => setActive(index)}
                onKeyDown={onKeyDown}
                onPointerMove={onMagnet}
              >
                {isVertical ? <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span> : null}
                <span className={styles.tabLabel}>{section.label}</span>
                {variant === 'preview' ? <span className={styles.excerpt}>{section.excerpt}</span> : null}
                <span className={styles.count}>{section.count}</span>
              </button>
            ))}
          </div>

          <div
            key={active}
            role="tabpanel"
            id={'panel-' + SECTIONS[active].key}
            aria-labelledby={'tab-' + SECTIONS[active].key}
            className={styles.panel}
            tabIndex={0}
          >
            <Panel section={SECTIONS[active].key} />
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <span>切换分区时保留当前阅读位置</span>
        <span className={styles.keys}>← →</span>
      </div>
    </div>
  );
}
