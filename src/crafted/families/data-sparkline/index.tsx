import { useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const VALUES = [1240, 1680, 1420, 2050, 1810, 2560, 1720];
const PREV = [1100, 1520, 1600, 1760, 1900, 2210, 2050];
const PERIODS = ['早市', '午市', '晚市', '夜宵'];
const MATRIX = [
  [220, 310, 480, 230],
  [260, 360, 620, 440],
  [300, 240, 560, 320],
  [420, 380, 730, 520],
  [360, 450, 610, 390],
  [510, 620, 940, 490],
  [380, 540, 570, 230],
];
const TOTAL = VALUES.reduce((a, b) => a + b, 0);
const HINTS: Record<string, string> = {
  line: '拖动或按 ← → 逐日读取客流。',
  area: '切换本期与上期，比较两条客流曲线。',
  bars: '点选一根柱子，查看当天客流与占比。',
  dots: '方向键在时段矩阵里移动，读取单格客流。',
  band: '切换置信区间，查看预测范围如何变宽。',
};

const W = 700;
const H = 120;
const PAD = 6;

function fmt(value: number) {
  return value.toLocaleString('zh-CN');
}

function points(values: number[]) {
  const max = Math.max(...values, 1) * 1.08;
  return values.map((value, index) => {
    const x = PAD + (index / (values.length - 1)) * (W - PAD * 2);
    const y = H - PAD - (value / max) * (H - PAD * 2);
    return [x, y] as [number, number];
  });
}

function pathOf(pts: [number, number][]) {
  return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
}

function areaOf(pts: [number, number][]) {
  return `${pathOf(pts)} L${pts[pts.length - 1][0].toFixed(1)} ${H} L${pts[0][0].toFixed(1)} ${H} Z`;
}

export default function Sparkline({ variant, reduced, seed }: CraftedProps) {
  const [cursor, setCursor] = useState(5);
  const [selected, setSelected] = useState(5);
  const [showCurrent, setShowCurrent] = useState(true);
  const [showPrev, setShowPrev] = useState(true);
  const [band, setBand] = useState<'80' | '95'>('80');
  const [dot, setDot] = useState({ day: 5, period: 2 });
  const dotRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const linePts = useMemo(() => points(VALUES), []);
  const prevPts = useMemo(() => points(PREV), []);
  const bandPts = useMemo(() => {
    const spread = band === '80' ? 270 : 430;
    const upper = points(VALUES.map((v) => v + spread));
    const lower = points(VALUES.map((v) => Math.max(0, v - spread))).slice().reverse();
    return pathOf(upper) + ' L' + lower.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L') + ' Z';
  }, [band]);

  const readAt = (index: number) => {
    setCursor(Math.min(6, Math.max(0, index)));
  };

  const onPlotPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    readAt(Math.round(ratio * 6));
  };

  const onPlotKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); readAt(cursor - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); readAt(cursor + 1); }
    if (event.key === 'Home') { event.preventDefault(); readAt(0); }
    if (event.key === 'End') { event.preventDefault(); readAt(6); }
  };

  const moveDot = (day: number, period: number) => {
    const nextDay = Math.min(6, Math.max(0, day));
    const nextPeriod = Math.min(3, Math.max(0, period));
    setDot({ day: nextDay, period: nextPeriod });
    dotRefs.current[nextPeriod * 7 + nextDay]?.focus();
  };

  const onDotKey = (event: React.KeyboardEvent<HTMLButtonElement>, day: number, period: number) => {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [day - 1, period],
      ArrowRight: [day + 1, period],
      ArrowUp: [day, period - 1],
      ArrowDown: [day, period + 1],
    };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      moveDot(move[0], move[1]);
    }
  };

  const chart = (() => {
    if (variant === 'area') {
      const current = points(VALUES);
      const previous = points(PREV);
      const targetY = H - PAD - (2000 / (Math.max(...VALUES) * 1.08)) * (H - PAD * 2);
      return (
        <>
          <div className={styles.plot}>
            <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="spark-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--c-accent)" stopOpacity="0.34" />
                  <stop offset="1" stopColor="var(--c-accent)" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <line className={styles.grid} x1="0" y1={targetY} x2={W} y2={targetY} />
              {showPrev ? <path className={styles.ghostArea} d={areaOf(previous)} /> : null}
              {showCurrent ? <path className={styles.areaFill} d={areaOf(current)} fill="url(#spark-area)" /> : null}
              {showPrev ? <path className={styles.ghostLine} d={pathOf(previous)} /> : null}
              {showCurrent ? <path className={styles.line} d={pathOf(current)} /> : null}
            </svg>
          </div>
          <div className={styles.legend}>
            <button type="button" className={styles.legendBtn} aria-pressed={showCurrent} onClick={() => setShowCurrent(!showCurrent)}>
              <i className={styles.swatchAccent} />本期
            </button>
            <button type="button" className={styles.legendBtn} aria-pressed={showPrev} onClick={() => setShowPrev(!showPrev)}>
              <i className={styles.swatchGhost} />上期
            </button>
            <span className={styles.legendNote}>虚线：目标 2,000 · 单位人次/日</span>
          </div>
        </>
      );
    }
    if (variant === 'bars') {
      const max = Math.max(...VALUES);
      return (
        <>
          <div className={styles.readoutRow}>
            <b>{DAYS[selected]}</b>
            <span>{fmt(VALUES[selected])} 人次</span>
            <em>占本周 {((VALUES[selected] / TOTAL) * 100).toFixed(1)}%</em>
          </div>
          <div className={styles.barsPlot}>
            {VALUES.map((value, index) => (
              <button
                key={DAYS[index]}
                type="button"
                className={styles.barCol}
                data-active={selected === index}
                onClick={() => setSelected(index)}
                aria-label={`${DAYS[index]} 客流 ${fmt(value)} 人次`}
                aria-pressed={selected === index}
              >
                <span className={styles.barTrack}>
                  <span className={styles.barFill} style={{ height: `${(value / max) * 100}%` }} />
                </span>
              </button>
            ))}
          </div>
        </>
      );
    }
    if (variant === 'dots') {
      const max = Math.max(...MATRIX.flat());
      return (
        <>
          <div className={styles.readoutRow}>
            <b>{DAYS[dot.day]} · {PERIODS[dot.period]}</b>
            <span>{fmt(MATRIX[dot.day][dot.period])} 人次</span>
            <em>采样 30 分钟</em>
          </div>
          <div className={styles.dotGrid} role="grid" aria-label="分时段客流矩阵">
            <span className={styles.dotAxis} />
            {DAYS.map((day) => <span key={day} className={styles.dotAxis}>{day.slice(1)}</span>)}
            {PERIODS.map((period, p) => (
              <div key={period} style={{ display: 'contents' }} role="row">
                <span className={styles.dotPeriod}>{period}</span>
                {DAYS.map((day, d) => {
                  const value = MATRIX[d][p];
                  const intensity = value / max;
                  return (
                    <button
                      key={day}
                      type="button"
                      role="gridcell"
                      ref={(el) => { dotRefs.current[p * 7 + d] = el; }}
                      tabIndex={dot.day === d && dot.period === p ? 0 : -1}
                      className={styles.dotCell}
                      data-active={dot.day === d && dot.period === p}
                      style={{ '--v': intensity.toFixed(3) } as CSSProperties}
                      onClick={() => setDot({ day: d, period: p })}
                      onKeyDown={(event) => onDotKey(event, d, p)}
                      aria-label={`${DAYS[d]} ${period} ${fmt(value)} 人次`}
                    >
                      <span className={styles.dotCore} />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className={styles.legend}>
            <span className={styles.legendNote}>点越大，该时段客流越高</span>
          </div>
        </>
      );
    }
    if (variant === 'band') {
      return (
        <>
          <div className={styles.readoutRow}>
            <b>预测客流</b>
            <span>{band === '80' ? '80%' : '95%'} 置信区间</span>
            <em>峰值带 {fmt(VALUES[5])} 人次</em>
          </div>
          <div className={styles.plot}>
            <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
              <path className={styles.bandFill} d={bandPts} />
              <path className={styles.medLine} d={pathOf(linePts)} />
              <line className={styles.grid} x1="0" y1={H - PAD} x2={W} y2={H - PAD} />
            </svg>
          </div>
        </>
      );
    }
    const active = linePts[cursor];
    return (
      <>
        <div className={styles.readoutRow}>
          <b>{DAYS[cursor]}</b>
          <span>{fmt(VALUES[cursor])} 人次</span>
          <em>较上期 {VALUES[cursor] >= PREV[cursor] ? '+' : ''}{fmt(VALUES[cursor] - PREV[cursor])}</em>
        </div>
        <div
          className={styles.plot}
          role="slider"
          tabIndex={0}
          aria-label="逐日客流读数"
          aria-valuemin={0}
          aria-valuemax={6}
          aria-valuenow={cursor}
          aria-valuetext={`${DAYS[cursor]} ${fmt(VALUES[cursor])} 人次`}
          onPointerMove={onPlotPointer}
          onPointerDown={onPlotPointer}
          onKeyDown={onPlotKey}
        >
          <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            <line className={styles.grid} x1="0" y1={H - PAD} x2={W} y2={H - PAD} />
            <path className={styles.ghostLine} d={pathOf(prevPts)} />
            <path className={styles.line} d={pathOf(linePts)} />
            <line className={styles.cursorLine} x1={active[0]} y1="0" x2={active[0]} y2={H} />
          </svg>
          <span
            className={styles.cursorDot}
            style={{ left: `${(active[0] / W) * 100}%`, top: `${(active[1] / H) * 100}%` }}
          />
          <span className={styles.peakTag} style={{ left: '72%', top: '4%' }}>周六峰值</span>
        </div>
      </>
    );
  })();

  return (
    <section className={styles.root} data-variant={variant} aria-label="本周门店客流迷你图">
      <header className={styles.head}>
        <div>
          <p className={styles.eyebrow}>DATA / 客流趋势</p>
          <h3 className={styles.title}>本周门店客流</h3>
        </div>
        <div className={styles.period}>08.18—08.24<span>2026 · 第 34 周</span></div>
      </header>

      <div className={styles.valueRow}>
        <div className={styles.valueWrap}>
          <span className={styles.value}>{fmt(TOTAL)}</span>
          <span className={styles.unit}>人次</span>
        </div>
        <div className={styles.delta}>
          <span>▲ 8.4%</span>
          <em>较上周 +{Math.round(TOTAL * 0.084).toLocaleString('zh-CN')}</em>
        </div>
      </div>

      {chart}

      {variant !== 'dots' ? (
        <div className={styles.axis}>
          {DAYS.map((day) => <span key={day}>{day}</span>)}
        </div>
      ) : null}

      {variant === 'band' ? (
        <div className={styles.seg}>
          <button type="button" aria-pressed={band === '80'} onClick={() => setBand('80')}>80% 区间</button>
          <button type="button" aria-pressed={band === '95'} onClick={() => setBand('95')}>95% 区间</button>
          <span className={styles.legendNote}>±{band === '80' ? '270' : '430'} 人次</span>
        </div>
      ) : null}

      <footer className={styles.foot}>
        <p>{reduced ? '已按减少动态设置，图表保持静态。' : HINTS[variant] || HINTS.line}</p>
        <span className={styles.stamp}>采样 168 次 · 更新 {String(seed).padStart(2, '0')}:00</span>
      </footer>
    </section>
  );
}
