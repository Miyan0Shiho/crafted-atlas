import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const CX = 110;
const CY = 104;
const R = 82;

function polar(deg: number, radius = R): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [CX + radius * Math.cos(rad), CY + radius * Math.sin(rad)];
}

function arcPath(from: number, to: number, radius = R) {
  const [x1, y1] = polar(from, radius);
  const [x2, y2] = polar(to, radius);
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

const degFor = (value: number) => -120 + value * 240;
const tempFor = (value: number) => Math.round(20 + value * 80);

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
        <span>FEEDBACK / 仪表</span>
        <span>{String(seed).padStart(2, '0')} · {tone}</span>
      </header>
      <div className={styles.head}>
        <h2 className={styles.title}>北岸变电站 · 3 号机组</h2>
        <p className={styles.deck}>把一个数值放进可读的刻度里：区间、峰值和阈值，都要比数字本身更早被看见。</p>
      </div>
      <div className={styles.body}>{children}</div>
      <footer className={styles.foot}>
        <span className={styles.caption}>{caption}</span>
        <span className={styles.unit}>冷却液温度 / °C · 采样 1 Hz</span>
      </footer>
    </div>
  );
}

function useDial(ref: React.RefObject<HTMLDivElement | null>, setValue: (next: number) => void) {
  const [dragging, setDragging] = useState(false);
  const fromPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((event.clientX - rect.left) / rect.width) * 220;
    const y = ((event.clientY - rect.top) / rect.height) * 150;
    let deg = (Math.atan2(y - CY, x - CX) * 180) / Math.PI + 90;
    if (deg > 180) deg -= 360;
    setValue(Math.min(1, Math.max(0, (Math.min(120, Math.max(-120, deg)) + 120) / 240)));
  };
  return { dragging, setDragging, fromPointer };
}

function ArcPanel({ tone, seed }: { tone: string; seed: number }) {
  const [value, setValue] = useState(0.64);
  const ref = useRef<HTMLDivElement | null>(null);
  const dial = useDial(ref, setValue);
  const angle = degFor(value);
  const [markerX, markerY] = polar(angle);
  return (
    <Frame variant="arc" tone={tone} seed={seed} caption="沿弧拖动或在轨道上使用方向键，读数与颜色同步改变。">
      <div
        ref={ref}
        className={styles.dial}
        role="slider"
        tabIndex={0}
        aria-label="机组冷却液温度"
        aria-valuemin={20}
        aria-valuemax={100}
        aria-valuenow={tempFor(value)}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); dial.setDragging(true); dial.fromPointer(event); }}
        onPointerMove={(event) => { if (dial.dragging) dial.fromPointer(event); }}
        onPointerUp={() => dial.setDragging(false)}
        onPointerCancel={() => dial.setDragging(false)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); setValue((v) => Math.min(1, v + 0.02)); }
          if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); setValue((v) => Math.max(0, v - 0.02)); }
        }}
      >
        <svg viewBox="0 0 220 150" aria-hidden="true">
          <path className={styles.arcBase} d={arcPath(-120, 120)} />
          <path className={styles.arcValue} pathLength={100} strokeDasharray={`${value * 100} 100`} d={arcPath(-120, 120)} />
          <path className={styles.arcSafe} d={arcPath(degFor(0.6875), degFor(1))} />
          <circle className={styles.arcMarker} cx={markerX} cy={markerY} r={4.5} />
          {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
            const [x1, y1] = polar(degFor(tick), R - 9);
            const [x2, y2] = polar(degFor(tick), R + 5);
            return <line key={tick} className={styles.arcTick} x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
          <text className={styles.arcLabel} x="18" y="140">20</text>
          <text className={styles.arcLabel} x="102" y="16">60</text>
          <text className={styles.arcLabel} x="192" y="140">100</text>
        </svg>
        <div className={styles.arcReadout}>
          <strong>{tempFor(value)}<i>°C</i></strong>
          <span>{value > 0.6875 ? '高于安全线 75°C' : '安全区内 · 余量 ' + (75 - tempFor(value)) + '°C'}</span>
        </div>
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>负载 {Math.round(value * 100)}% · 转速 1,480 rpm</span>
        <button type="button" className={styles.action} onClick={() => setValue(0.64)}>回到巡航值</button>
      </div>
    </Frame>
  );
}

function BarPanel({ tone, seed }: { tone: string; seed: number }) {
  const [value, setValue] = useState(0.52);
  const setFromPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setValue(Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)));
  };
  return (
    <Frame variant="bar" tone={tone} seed={seed} caption="三段负载区间固定在轨道上，点击或拖动只改变指针位置。">
      <div className={styles.barHead}>
        <strong>{tempFor(value)}<i>°C</i></strong>
        <span>{value < 0.55 ? '轻载' : value < 0.8 ? '标准负载' : '接近上限'}</span>
      </div>
      <div
        className={styles.barTrack}
        role="slider"
        tabIndex={0}
        aria-label="负载区间"
        aria-valuemin={20}
        aria-valuemax={100}
        aria-valuenow={tempFor(value)}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); setFromPointer(event); }}
        onPointerMove={(event) => { if (event.buttons === 1) setFromPointer(event); }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); setValue((v) => Math.min(1, v + 0.03)); }
          if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); setValue((v) => Math.max(0, v - 0.03)); }
        }}
      >
        <span className={styles.zone} data-zone="low" style={{ width: '55%' }}>轻载</span>
        <span className={styles.zone} data-zone="mid" style={{ width: '25%' }}>标准</span>
        <span className={styles.zone} data-zone="high" style={{ width: '20%' }}>上限</span>
        <span className={styles.barFill} style={{ width: `${value * 100}%` }} />
        <span className={styles.barNeedle} style={{ left: `${value * 100}%` }} />
        <span className={styles.barLimit} style={{ left: '80%' }} aria-hidden="true" />
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>告警线 84°C · 当前余量 {Math.max(0, 84 - tempFor(value))}°C</span>
        <span className={styles.actions}>
          <button type="button" className={styles.chip} onClick={() => setValue(0.3)}>轻载</button>
          <button type="button" className={styles.chip} onClick={() => setValue(0.55)}>标准</button>
          <button type="button" className={styles.chip} onClick={() => setValue(0.86)}>满载</button>
        </span>
      </div>
    </Frame>
  );
}

function GaugePanel({ tone, seed }: { tone: string; seed: number }) {
  const [value, setValue] = useState(0.58);
  const [peak, setPeak] = useState(0.58);
  const ref = useRef<HTMLDivElement | null>(null);
  const dial = useDial(ref, setValue);
  useEffect(() => { setPeak((p) => Math.max(p, value)); }, [value]);
  const angle = degFor(value);
  const peakAngle = degFor(peak);
  const [px, py] = polar(peakAngle, R - 12);
  return (
    <Frame variant="gauge" tone={tone} seed={seed} caption="指针拖动后会留下峰值刻痕；复位峰值不影响当前读数。">
      <div
        ref={ref}
        className={styles.gauge}
        role="slider"
        tabIndex={0}
        aria-label="机组温度指针"
        aria-valuemin={20}
        aria-valuemax={100}
        aria-valuenow={tempFor(value)}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); dial.setDragging(true); dial.fromPointer(event); }}
        onPointerMove={(event) => { if (dial.dragging) dial.fromPointer(event); }}
        onPointerUp={() => dial.setDragging(false)}
        onPointerCancel={() => dial.setDragging(false)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); setValue((v) => Math.min(1, v + 0.02)); }
          if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); setValue((v) => Math.max(0, v - 0.02)); }
        }}
      >
        <svg viewBox="0 0 220 150" aria-hidden="true">
          <path className={styles.gaugeBase} d={arcPath(-120, 120)} />
          <path className={styles.gaugeRed} d={arcPath(degFor(0.8), 120)} />
          {Array.from({ length: 13 }, (_, i) => {
            const t = i / 12;
            const [x1, y1] = polar(degFor(t), R - (i % 3 === 0 ? 12 : 7));
            const [x2, y2] = polar(degFor(t), R);
            return <line key={i} className={styles.gaugeTick} data-major={i % 3 === 0} x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
          <circle className={styles.peakMark} cx={px} cy={py} r={2.6} />
          <line className={styles.needle} x1={CX} y1={CY} x2={CX} y2={CY - R + 16} transform={`rotate(${angle} ${CX} ${CY})`} />
          <circle className={styles.hub} cx={CX} cy={CY} r={5} />
          <text className={styles.gaugeLabel} x="20" y="140">20</text>
          <text className={styles.gaugeLabel} x="190" y="140">100</text>
        </svg>
        <div className={styles.gaugeReadout}>
          <strong>{tempFor(value)}<i>°C</i></strong>
          <span>峰值 {Math.round(20 + peak * 80)}°C</span>
        </div>
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>红色刻度为 84°C 以上区间。</span>
        <button type="button" className={styles.actionGhost} onClick={() => setPeak(value)}>复位峰值</button>
      </div>
    </Frame>
  );
}

function SparkPanel({ tone, seed }: { tone: string; seed: number }) {
  const [samples, setSamples] = useState<number[]>(() =>
    Array.from({ length: 18 }, (_, i) => {
      const base = 0.42 + 0.16 * Math.sin((i + seed) * 0.62);
      return Math.min(0.92, Math.max(0.24, base + 0.05 * Math.cos(i * 1.7)));
    }),
  );
  const [live, setLive] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const width = 300;
  const height = 92;
  const pad = 6;
  useEffect(() => {
    if (!live) return;
    const id = window.setInterval(() => {
      setSamples((prev) => {
        const next = Math.min(0.95, Math.max(0.2, 0.44 + 0.2 * Math.sin((prev.length + seed) * 0.7) + 0.08 * Math.cos(prev.length * 1.3)));
        return [...prev.slice(-23), next];
      });
    }, 1500);
    return () => window.clearInterval(id);
  }, [live, seed]);
  const points = samples.map((value, index) => {
    const x = pad + (index / Math.max(1, samples.length - 1)) * (width - pad * 2);
    const y = height - pad - value * (height - pad * 2);
    return [x, y] as const;
  });
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L ${width - pad} ${height - pad} L ${pad} ${height - pad} Z`;
  const shown = selected !== null ? samples[selected] : samples[samples.length - 1];
  const shownIndex = selected !== null ? selected : samples.length - 1;
  const pick = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    setSelected(Math.round(ratio * (samples.length - 1)));
  };
  return (
    <Frame variant="spark" tone={tone} seed={seed} caption="点按曲线选择某个样本，方向键逐格移动，右侧读数随之回看。">
      <div className={styles.sparkHead}>
        <strong>{tempFor(shown)}<i>°C</i></strong>
        <span>样本 {shownIndex + 1} / {samples.length} · {live ? '自动采样中' : '手动采样'}</span>
      </div>
      <div
        className={styles.spark}
        role="slider"
        tabIndex={0}
        aria-label="历史温度样本"
        aria-valuemin={1}
        aria-valuemax={samples.length}
        aria-valuenow={shownIndex + 1}
        onPointerDown={pick}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') { event.preventDefault(); setSelected((s) => Math.min(samples.length - 1, (s ?? samples.length - 1) + 1)); }
          if (event.key === 'ArrowLeft') { event.preventDefault(); setSelected((s) => Math.max(0, (s ?? samples.length) - 1)); }
        }}
      >
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
          <line className={styles.sparkGuide} x1={pad} y1={height - pad - 0.6875 * (height - pad * 2)} x2={width - pad} y2={height - pad - 0.6875 * (height - pad * 2)} />
          <path className={styles.sparkArea} d={area} />
          <path className={styles.sparkLine} d={line} />
          {points[shownIndex] ? <circle className={styles.sparkDot} cx={points[shownIndex][0]} cy={points[shownIndex][1]} r={3.4} /> : null}
        </svg>
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>安全线 75°C · 保留最近 24 个样本</span>
        <span className={styles.actions}>
          <button
            type="button"
            className={styles.action}
            onClick={() => {
              setSamples((prev) => [...prev.slice(-23), Math.min(0.95, Math.max(0.2, 0.44 + 0.2 * Math.sin((prev.length + seed) * 0.7)))]);
              setSelected(null);
            }}
          >
            立即采样
          </button>
          <button type="button" className={styles.actionGhost} aria-pressed={live} onClick={() => setLive((v) => !v)}>
            {live ? '停止采样' : '自动采样'}
          </button>
        </span>
      </div>
    </Frame>
  );
}

function ThresholdPanel({ tone, seed }: { tone: string; seed: number }) {
  const [value, setValue] = useState(0.58);
  const [threshold, setThreshold] = useState(0.72);
  const alarm = value >= threshold;
  const setFromPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setValue(Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)));
  };
  return (
    <Frame variant="threshold" tone={tone} seed={seed} caption={alarm ? '已越过阈值：仪表转为告警态，但不改变机组本身。' : '阈值是一条可讨论的线：调整它，判断也跟着变。'}>
      <div className={styles.thresholdHead}>
        <strong data-alarm={alarm}>{tempFor(value)}<i>°C</i></strong>
        <span className={styles.alarmTag} data-alarm={alarm}>{alarm ? '越过阈值' : '阈值内'}</span>
      </div>
      <div
        className={styles.thresholdTrack}
        role="slider"
        tabIndex={0}
        aria-label="当前温度"
        aria-valuemin={20}
        aria-valuemax={100}
        aria-valuenow={tempFor(value)}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); setFromPointer(event); }}
        onPointerMove={(event) => { if (event.buttons === 1) setFromPointer(event); }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); setValue((v) => Math.min(1, v + 0.02)); }
          if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); setValue((v) => Math.max(0, v - 0.02)); }
        }}
      >
        <span className={styles.thresholdFill} style={{ width: `${value * 100}%` }} data-alarm={alarm} />
        <span className={styles.thresholdZone} style={{ left: `${threshold * 100}%` }} />
        <span className={styles.thresholdCurrent} style={{ left: `${value * 100}%` }} />
      </div>
      <div className={styles.thresholdMeta}>
        <span>当前 {tempFor(value)}°C</span>
        <span>阈值 {tempFor(threshold)}°C</span>
        <span>余量 {Math.max(0, tempFor(threshold) - tempFor(value))}°C</span>
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>调低阈值会提前触发告警，不影响冷却系统。</span>
        <span className={styles.actions}>
          <button type="button" className={styles.chip} onClick={() => setThreshold((t) => Math.max(0.3, t - 0.03))}>阈值 −</button>
          <button type="button" className={styles.chip} onClick={() => setThreshold((t) => Math.min(0.98, t + 0.03))}>阈值 +</button>
          <button type="button" className={styles.actionGhost} onClick={() => { setValue(0.58); setThreshold(0.72); }}>复位</button>
        </span>
      </div>
    </Frame>
  );
}

export default function Meter({ variant, tone, seed }: CraftedProps) {
  if (variant === 'bar') return <BarPanel tone={tone} seed={seed} />;
  if (variant === 'gauge') return <GaugePanel tone={tone} seed={seed} />;
  if (variant === 'spark') return <SparkPanel tone={tone} seed={seed} />;
  if (variant === 'threshold') return <ThresholdPanel tone={tone} seed={seed} />;
  return <ArcPanel tone={tone} seed={seed} />;
}
