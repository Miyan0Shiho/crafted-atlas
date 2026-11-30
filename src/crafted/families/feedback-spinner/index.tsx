import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const CADENCES = [
  { label: '舒缓', value: 1.5 },
  { label: '常规', value: 0.95 },
  { label: '急促', value: 0.58 },
];

function Frame({ variant, tone, seed, reduced, caption, children }: {
  variant: string;
  tone: string;
  seed: number;
  reduced: boolean;
  caption: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={styles.root} data-variant={variant} data-tone={tone} data-reduced={reduced}>
      <header className={styles.meta}>
        <span>FEEDBACK / 加载</span>
        <span>{String(seed).padStart(2, '0')} · {tone}</span>
      </header>
      <div className={styles.head}>
        <h2 className={styles.title}>城市传感网 · 边缘节点</h2>
        <p className={styles.deck}>正在同步 42 个观测点：转速、呼吸与绕行，决定这段等待的性格。</p>
      </div>
      <div className={styles.body}>{children}</div>
      <footer className={styles.foot}>
        <span className={styles.caption}>{caption}</span>
        <span className={styles.node}>GATEWAY 03 / MQTT · 已连接</span>
      </footer>
    </div>
  );
}

function OrbitPanel({ tone, seed, reduced }: { tone: string; seed: number; reduced: boolean }) {
  const [boost, setBoost] = useState(false);
  return (
    <Frame variant="orbit" tone={tone} seed={seed} reduced={reduced} caption={boost ? '按住期间轨道加速三次，松手回到慢速。' : '按住按钮或空格键，观察同一段等待被加速。'}>
      <div className={styles.stageArea}>
        <div className={styles.orbit} style={{ '--spin': boost ? '1.35s' : '5.2s' } as CSSProperties} aria-hidden="true">
          <span className={styles.orbitCore} />
          <span className={styles.ringA}><i /></span>
          <span className={styles.ringB}><i /><i /></span>
        </div>
      </div>
      <div className={styles.readout}>
        <span><b>42</b> 个观测点待回传</span>
        <span>轨道周期 <b>{boost ? '1.35' : '5.20'}</b> s</span>
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>{boost ? '加速中 · 按住不放' : '慢速巡航 · 丢包重传已开启'}</span>
        <button
          type="button"
          className={styles.action}
          aria-pressed={boost}
          onPointerDown={() => setBoost(true)}
          onPointerUp={() => setBoost(false)}
          onPointerLeave={() => setBoost(false)}
          onPointerCancel={() => setBoost(false)}
          onKeyDown={(event) => {
            if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
              event.preventDefault();
              setBoost(true);
            }
          }}
          onKeyUp={(event) => {
            if (event.key === ' ' || event.key === 'Enter') setBoost(false);
          }}
        >
          {boost ? '松开减速' : '按住加速'}
        </button>
      </div>
    </Frame>
  );
}

function DotsPanel({ tone, seed, reduced }: { tone: string; seed: number; reduced: boolean }) {
  const [cadence, setCadence] = useState(1);
  const speed = CADENCES[cadence].value;
  return (
    <Frame variant="dots" tone={tone} seed={seed} reduced={reduced} caption={`当前节奏「${CADENCES[cadence].label}」，七个点到齐即算一轮。`}>
      <div className={styles.stageArea}>
        <div className={styles.dots} aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <span
              key={i}
              style={{ animationDuration: `${speed}s`, animationDelay: `${i * speed / 9}s` }}
            />
          ))}
        </div>
      </div>
      <div className={styles.readout}>
        <span><b>{Math.round(60 / speed)}</b> 轮 / 分钟</span>
        <span>已等待 <b>3.4</b> s</span>
      </div>
      <div className={styles.rowBetween}>
        <div className={styles.segmented} role="group" aria-label="点的节奏">
          {CADENCES.map((item, index) => (
            <button
              key={item.label}
              type="button"
              className={index === cadence ? styles.segOn : styles.segBtn}
              aria-pressed={index === cadence}
              onClick={() => setCadence(index)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className={styles.note}>节奏是可选的，等待不是。</span>
      </div>
    </Frame>
  );
}

function LinePanel({ tone, seed, reduced }: { tone: string; seed: number; reduced: boolean }) {
  const [runKey, setRunKey] = useState(0);
  const [paused, setPaused] = useState(false);
  return (
    <Frame variant="line" tone={tone} seed={seed} reduced={reduced} caption={paused ? '路线停在半途，数据仍在缓存。' : '一条线从西湖走到城站，走完之前，画面不会先到。'}>
      <div className={styles.stageArea}>
        <svg className={styles.route} viewBox="0 0 240 120" role="img" aria-label="从西湖到城站的同步路线">
          <path className={styles.routeBase} d="M 18 92 C 54 92, 48 34, 92 34 S 132 78, 168 78 S 202 24, 224 24" />
          <path
            key={runKey}
            className={styles.routeLine}
            data-paused={paused}
            pathLength={100}
            d="M 18 92 C 54 92, 48 34, 92 34 S 132 78, 168 78 S 202 24, 224 24"
          />
          <circle cx="18" cy="92" r="3" className={styles.routeDot} />
          <circle cx="92" cy="34" r="3" className={styles.routeDot} />
          <circle cx="168" cy="78" r="3" className={styles.routeDot} />
          <circle cx="224" cy="24" r="3" className={styles.routeDot} />
          <text x="18" y="108" className={styles.routeLabel}>西湖</text>
          <text x="86" y="22" className={styles.routeLabel}>武林门</text>
          <text x="203" y="16" className={styles.routeLabel}>城站</text>
        </svg>
      </div>
      <div className={styles.readout}>
        <span>路径 <b>3 / 4</b> 已确认</span>
        <span>缓存 <b>1.8</b> MB</span>
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>{paused ? '已暂停 · 位置保留' : '线路绘制中 · 每段约 0.8 秒'}</span>
        <span className={styles.actions}>
          <button type="button" className={styles.action} onClick={() => { setPaused(false); setRunKey((k) => k + 1); }}>重新绘制</button>
          <button type="button" className={styles.actionGhost} onClick={() => setPaused((v) => !v)}>{paused ? '继续' : '暂停'}</button>
        </span>
      </div>
    </Frame>
  );
}

function MorphPanel({ tone, seed, reduced }: { tone: string; seed: number; reduced: boolean }) {
  const [running, setRunning] = useState(!reduced);
  return (
    <Frame variant="morph" tone={tone} seed={seed} reduced={reduced} caption={running ? '形状在收敛与舒展之间往返，像节点在协商带宽。' : '形变暂停，形状停在当前相位。'}>
      <div className={styles.stageArea}>
        <button
          type="button"
          className={styles.morphButton}
          aria-pressed={running}
          aria-label={running ? '暂停形变' : '开始形变'}
          onClick={() => setRunning((v) => !v)}
        >
          <span className={styles.morphShape} data-run={running} aria-hidden="true">
            <span className={styles.morphCore} />
          </span>
        </button>
      </div>
      <div className={styles.readout}>
        <span>相位 <b>{running ? '往返' : '保持'}</b></span>
        <span>带宽 <b>12.6</b> Mbps</span>
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>点按中央形状也可暂停。</span>
        <button type="button" className={styles.action} onClick={() => setRunning((v) => !v)}>
          {running ? '暂停形变' : '继续形变'}
        </button>
      </div>
    </Frame>
  );
}

function ProgressPanel({ tone, seed, reduced }: { tone: string; seed: number; reduced: boolean }) {
  const [value, setValue] = useState(0.36);
  const [active, setActive] = useState(!reduced);
  const [attempt, setAttempt] = useState(2);
  useEffect(() => {
    if (!active || value >= 1) return;
    const id = window.setInterval(() => setValue((v) => Math.min(1, v + 0.012)), 110);
    return () => window.clearInterval(id);
  }, [active, value]);
  useEffect(() => {
    if (value >= 1) setActive(false);
  }, [value]);
  const done = value >= 1;
  return (
    <Frame variant="progress" tone={tone} seed={seed} reduced={reduced} caption={done ? '回传完成，42 个观测点已入队。' : `第 ${attempt} 次尝试，进度是确定的，等待因此可预期。`}>
      <div className={styles.stageArea}>
        <div
          className={styles.progressRing}
          style={{ '--p': value } as CSSProperties}
          role="progressbar"
          aria-label="数据回传进度"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(value * 100)}
        >
          <span className={styles.progressInner}>
            <b>{Math.round(value * 100)}<i>%</i></b>
            <em>{done ? '完成' : '回传中'}</em>
          </span>
        </div>
      </div>
      <div className={styles.readout}>
        <span>已传 <b>{Math.round(value * 6.4 * 10) / 10}</b> / 6.4 MB</span>
        <span>重试 <b>{attempt}</b> / 3 次</span>
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note} aria-live="polite">{done ? '链路稳定 · 延迟 21 ms' : active ? '分片传输中 · 每片 64 KB' : '已暂停 · 可从断点继续'}</span>
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            if (done) { setValue(0); setAttempt((a) => a + 1); setActive(true); return; }
            setActive((v) => !v);
          }}
        >
          {done ? '重新连接' : active ? '暂停回传' : '继续回传'}
        </button>
      </div>
    </Frame>
  );
}

export default function Spinner({ variant, tone, reduced, seed }: CraftedProps) {
  if (variant === 'dots') return <DotsPanel tone={tone} seed={seed} reduced={reduced} />;
  if (variant === 'line') return <LinePanel tone={tone} seed={seed} reduced={reduced} />;
  if (variant === 'morph') return <MorphPanel tone={tone} seed={seed} reduced={reduced} />;
  if (variant === 'progress') return <ProgressPanel tone={tone} seed={seed} reduced={reduced} />;
  return <OrbitPanel tone={tone} seed={seed} reduced={reduced} />;
}
