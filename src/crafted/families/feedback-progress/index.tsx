import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const FILES = [
  { name: '1953 年河道测量图', size: '842 MB' },
  { name: '旧城改造批复 · 卷三', size: '1.1 GB' },
  { name: '第七批历史地图索引', size: '418 MB' },
];

const STEPS = [
  { title: '读取目录', detail: '扫描 1,840 页，识别折页与缺页。', time: '00:12' },
  { title: '校验去重', detail: '按 SHA-256 对比既有馆藏，剔除重复。', time: '00:26' },
  { title: '建立索引', detail: '抽取地名、年代与责任者，写入检索库。', time: '00:38' },
  { title: '发布快照', detail: '生成第 7 批快照，向阅览室开放。', time: '00:04' },
];

function useTicker(active: boolean, tick: () => void, ms = 90) {
  const ref = useRef(tick);
  ref.current = tick;
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => ref.current(), ms);
    return () => window.clearInterval(id);
  }, [active, ms]);
}

function Frame({ variant, tone, seed, caption, children }: {
  variant: string;
  tone: string;
  seed: number;
  caption: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={styles.root} data-variant={variant} data-tone={tone}>
      <header className={styles.meta}>
        <span>FEEDBACK / 进度</span>
        <span>{String(seed).padStart(2, '0')} · {tone}</span>
      </header>
      <div className={styles.head}>
        <h2 className={styles.title}>市档案馆 · 批量归档</h2>
        <p className={styles.deck}>三份扫描件正在入藏：逐页校验、去重，再写入检索索引。</p>
      </div>
      <div className={styles.body}>{children}</div>
      <footer className={styles.foot}>
        <span className={styles.caption}>{caption}</span>
        <span className={styles.chips}>
          {FILES.map((file) => <i key={file.name}>{file.name} · {file.size}</i>)}
        </span>
      </footer>
    </div>
  );
}

function BarPanel({ reduced, tone, seed }: { reduced: boolean; tone: string; seed: number }) {
  const [value, setValue] = useState(0.34);
  const [running, setRunning] = useState(!reduced);
  useTicker(running && value < 1, () => setValue((v) => Math.min(1, v + 0.008)));
  const done = value >= 0.999;
  const seek = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setValue(Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)));
    setRunning(false);
  };
  return (
    <Frame variant="bar" tone={tone} seed={seed} caption={done ? '归档完成，阅览室已可见。' : '点击轨道可定位，方向键微调 2%。'}>
      <div className={styles.readout}>
        <strong className={styles.big}>{Math.round(value * 100)}<i>%</i></strong>
        <span>已校验 {Math.round(value * 1840)} / 1,840 页<br />写入 6 个全宗 · 第 7 批</span>
      </div>
      <div
        className={styles.track}
        role="slider"
        tabIndex={0}
        aria-label="归档进度"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        onPointerDown={seek}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
            event.preventDefault();
            setValue((v) => Math.min(1, v + 0.02));
            setRunning(false);
          }
          if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
            event.preventDefault();
            setValue((v) => Math.max(0, v - 0.02));
            setRunning(false);
          }
        }}
      >
        <span className={styles.trackFill} style={{ width: `${value * 100}%` }} />
        <span className={styles.trackGrid} aria-hidden="true" />
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>SHA-256 逐页比对 · 重复 3 页</span>
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            if (done) { setValue(0); setRunning(true); return; }
            setRunning((r) => !r);
          }}
        >
          {done ? '重新归档' : running ? '暂停归档' : '继续归档'}
        </button>
      </div>
    </Frame>
  );
}

function RingPanel({ tone, seed }: { tone: string; seed: number }) {
  const [value, setValue] = useState(0.62);
  const [dragging, setDragging] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const setFromPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    let deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
    if (deg < 0) deg += 360;
    setValue(deg / 360);
  };
  return (
    <Frame variant="ring" tone={tone} seed={seed} caption="拖动圆环或用方向键校准，松手后保留读数。">
      <div className={styles.ringWrap}>
        <div
          ref={ref}
          className={`${styles.ring} ${dragging ? styles.ringActive : ''}`}
          role="slider"
          tabIndex={0}
          aria-label="归档比例"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(value * 100)}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragging(true);
            setFromPointer(event);
          }}
          onPointerMove={(event) => { if (dragging) setFromPointer(event); }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
              event.preventDefault(); setValue((v) => Math.min(1, v + 0.02));
            }
            if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
              event.preventDefault(); setValue((v) => Math.max(0, v - 0.02));
            }
            if (event.key === 'Home') { event.preventDefault(); setValue(0); }
            if (event.key === 'End') { event.preventDefault(); setValue(1); }
          }}
        >
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r={radius} className={styles.ringBase} />
            <circle
              cx="60"
              cy="60"
              r={radius}
              className={styles.ringValue}
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - value)}
            />
          </svg>
          <span className={styles.ringCenter}>
            <strong>{Math.round(value * 100)}</strong>
            <i>% 已入藏</i>
          </span>
        </div>
        <div className={styles.ringSide}>
          <span className={styles.monoLabel}>本批总量</span>
          <b>2.4 GB</b>
          <span className={styles.monoLabel}>预计剩余</span>
          <b>{Math.max(0, Math.round((1 - value) * 92))} 秒</b>
          <span className={styles.note}>拖动时暂停自动推进</span>
        </div>
      </div>
    </Frame>
  );
}

function SegmentsPanel({ tone, seed }: { tone: string; seed: number }) {
  const [parts, setParts] = useState(() => Array.from({ length: 12 }, (_, i) => i < 7));
  const done = parts.filter(Boolean).length;
  return (
    <Frame variant="segments" tone={tone} seed={seed} caption="每格是一册档案；点按可手动标记，补齐后自动封存。">
      <div className={styles.readout}>
        <strong className={styles.big}>{done}<i>/12</i></strong>
        <span>册已校验<br />{done === 12 ? '整批封存完成' : `剩余 ${12 - done} 册待核对`}</span>
      </div>
      <div className={styles.segments} role="group" aria-label="分册校验">
        {parts.map((on, index) => (
          <button
            key={index}
            type="button"
            className={`${styles.segment} ${on ? styles.segmentOn : ''}`}
            aria-pressed={on}
            aria-label={`第 ${index + 1} 册`}
            onClick={() => setParts((prev) => prev.map((v, i) => (i === index ? !v : v)))}
          >
            <span>{String(index + 1).padStart(2, '0')}</span>
          </button>
        ))}
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>{done === 12 ? '封存码 SH-07-112' : '缺页将回退至上一分册'}</span>
        <span className={styles.actions}>
          <button type="button" className={styles.action} onClick={() => setParts(parts.map(() => true))}>全部补齐</button>
          <button type="button" className={styles.actionGhost} onClick={() => setParts(parts.map((_, i) => i < 3))}>重置</button>
        </span>
      </div>
    </Frame>
  );
}

function IndeterminatePanel({ tone, seed, reduced }: { tone: string; seed: number; reduced: boolean }) {
  const [seconds, setSeconds] = useState(4);
  const [cancelled, setCancelled] = useState(false);
  useEffect(() => {
    if (cancelled) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [cancelled]);
  return (
    <Frame variant="indeterminate" tone={tone} seed={seed} caption={cancelled ? '已取消等待，队列位置保留 10 分钟。' : '总量未知时，只报告已经等待了多久。'}>
      <div className={styles.readout}>
        <strong className={styles.big}>{String(Math.floor(seconds / 60)).padStart(2, '0')}<i>:{String(seconds % 60).padStart(2, '0')}</i></strong>
        <span>{cancelled ? '等待已取消' : '正在等待存储节点回应'}<br />队列第 4 位 · 节点 storage-03</span>
      </div>
      <div className={`${styles.scan} ${cancelled ? styles.scanOff : ''}`} data-reduced={reduced} aria-hidden="true">
        <span className={styles.scanBar} />
      </div>
      <div className={styles.queue}>
        {['打包扫描件', '申请写入配额', '等待节点回执'].map((line, index) => (
          <div key={line} className={styles.queueRow} data-idle={cancelled}>
            <i aria-hidden="true" />
            <span>{line}</span>
            <em>{cancelled ? '暂停' : index === 0 ? '完成' : '进行中'}</em>
          </div>
        ))}
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note} aria-live="polite">{cancelled ? '没有数据丢失。' : '超过 60 秒将自动降级到备用节点。'}</span>
        <button
          type="button"
          className={styles.action}
          onClick={() => { if (cancelled) { setCancelled(false); setSeconds(0); } else setCancelled(true); }}
        >
          {cancelled ? '重新排队' : '取消等待'}
        </button>
      </div>
    </Frame>
  );
}

function StepsPanel({ tone, seed }: { tone: string; seed: number }) {
  const [active, setActive] = useState(2);
  const finished = active >= STEPS.length;
  return (
    <Frame variant="steps" tone={tone} seed={seed} caption={finished ? '第 7 批已发布，检索库同步完成。' : '点击任一阶段可回看细节，也可推进到下一步。'}>
      <ol className={styles.steps}>
        {STEPS.map((step, index) => {
          const state = index < active ? 'done' : index === active ? 'current' : 'todo';
          return (
            <li key={step.title}>
              <button
                type="button"
                className={`${styles.step} ${styles['step_' + state]}`}
                aria-current={state === 'current' ? 'step' : undefined}
                onClick={() => setActive(index)}
              >
                <span className={styles.stepDot} aria-hidden="true">{state === 'done' ? '✓' : index + 1}</span>
                <span className={styles.stepText}>
                  <b>{step.title}</b>
                  <em>{state === 'done' ? '已完成 · ' : state === 'current' ? '进行中 · ' : '等待 · '}{step.time}</em>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className={styles.stepDetail}>
        <span>{finished ? '全部阶段已完成。' : STEPS[active]?.detail}</span>
        <button
          type="button"
          className={styles.action}
          disabled={finished}
          onClick={() => setActive((v) => Math.min(STEPS.length, v + 1))}
        >
          {finished ? '已发布' : '推进到下一阶段'}
        </button>
      </div>
    </Frame>
  );
}

export default function Progress({ variant, tone, reduced, seed }: CraftedProps) {
  if (variant === 'ring') return <RingPanel tone={tone} seed={seed} />;
  if (variant === 'segments') return <SegmentsPanel tone={tone} seed={seed} />;
  if (variant === 'indeterminate') return <IndeterminatePanel tone={tone} seed={seed} reduced={reduced} />;
  if (variant === 'steps') return <StepsPanel tone={tone} seed={seed} />;
  return <BarPanel tone={tone} seed={seed} reduced={reduced} />;
}
