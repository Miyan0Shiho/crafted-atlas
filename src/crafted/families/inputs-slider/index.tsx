import { useMemo, useRef, useState } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const LEVELS = [
  { label: '小', size: 13 },
  { label: '标准', size: 16 },
  { label: '大', size: 20 },
  { label: '特大', size: 25 },
];
const HOURS = 24;

export default function Slider({ variant, tone, reduced, seed }: CraftedProps) {
  const [value, setValue] = useState(62);
  const [min, setMin] = useState(9);
  const [max, setMax] = useState(18);
  const [step, setStep] = useState(1);
  const [px, setPx] = useState(1440);
  const [elastic, setElastic] = useState(48);
  const [dragging, setDragging] = useState(false);
  const [scrubbing, setScrubbing] = useState(false);
  const [drag, setDrag] = useState<'min' | 'max' | null>(null);
  const rangeRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const title = variant === 'track' ? '展厅亮度' : variant === 'range' ? '开放时段' : variant === 'stepped' ? '正文字号' : variant === 'elastic' ? '环境音量' : '画布宽度';

  const ticks = useMemo(() => Array.from({ length: 33 }, (_, index) => index), []);
  const time = (hour: number) => String(hour).padStart(2, '0') + ':00';
  const rangeSummary = time(min) + ' — ' + time(max) + ' · 共 ' + (max - min) + ' 小时';

  const updateRange = (clientX: number, which: 'min' | 'max') => {
    const rect = rangeRef.current?.getBoundingClientRect();
    if (!rect) return;
    const next = Math.round(clamp((clientX - rect.left) / rect.width, 0, 1) * HOURS);
    if (which === 'min') setMin(Math.min(next, max - 1));
    else setMax(Math.max(next, min + 1));
  };

  const updateRuler = (clientX: number) => {
    const rect = rulerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = clamp((clientX - rect.left) / rect.width, 0, 1);
    setPx(Math.round((320 + pct * 1600) / 8) * 8);
  };

  return (
    <div className={styles.root} data-variant={variant} data-tone={tone} data-reduced={reduced ? 'true' : undefined}>
      <div className={styles.meta}>
        <span>滑块 / {title} · 连续值</span>
        <span>{String(seed).padStart(2, '0')} / {tone}</span>
      </div>

      <div className={styles.panel}>
        <div className={styles.head}>
          <h3 className={styles.title}>{title}</h3>
          <span className={styles.badge}>{variant}</span>
        </div>

        {variant === 'track' ? (
          <div className={styles.block}>
            <div className={styles.readout}>
              <strong>{value}</strong><span>%</span>
              <em>{value < 30 ? '偏暗，适合投影' : value < 75 ? '日常展厅照度' : '接近全亮，注意眩光'}</em>
            </div>
            <div className={styles.hit}>
              <div className={styles.track}>
                <div className={styles.fill} style={{ width: value + '%' }} />
                <div className={styles.thumb} style={{ left: value + '%' }}><i /></div>
              </div>
              <input
                className={styles.rangeInput}
                type="range"
                min={0}
                max={100}
                value={value}
                aria-label="展厅亮度"
                onChange={(event) => setValue(Number(event.target.value))}
              />
            </div>
            <div className={styles.ends}><span>0</span><span>50</span><span>100</span></div>
            <div className={styles.presets}>
              {[25, 50, 75, 100].map((preset) => (
                <button key={preset} type="button" className={styles.preset} onClick={() => setValue(preset)}>{preset}%</button>
              ))}
            </div>
          </div>
        ) : null}

        {variant === 'range' ? (
          <div className={styles.block}>
            <div className={styles.rangeReadout}>
              <span>{time(min)}</span>
              <em>{max - min} 小时开放</em>
              <span>{time(max)}</span>
            </div>
            <div
              className={styles.rangeTrack}
              ref={rangeRef}
              onPointerDown={(event) => {
                const rect = rangeRef.current?.getBoundingClientRect();
                if (!rect) return;
                const hour = Math.round(clamp((event.clientX - rect.left) / rect.width, 0, 1) * HOURS);
                const which = Math.abs(hour - min) <= Math.abs(hour - max) ? 'min' : 'max';
                setDrag(which);
                updateRange(event.clientX, which);
              }}
              onPointerMove={(event) => { if (drag) updateRange(event.clientX, drag); }}
              onPointerUp={() => setDrag(null)}
              onPointerCancel={() => setDrag(null)}
            >
              <div className={styles.rangeFill} style={{ left: (min / HOURS) * 100 + '%', width: ((max - min) / HOURS) * 100 + '%' }} />
              <div
                className={styles.rangeThumb}
                role="slider"
                tabIndex={0}
                aria-label="开始时间"
                aria-valuemin={0}
                aria-valuemax={HOURS - 1}
                aria-valuenow={min}
                aria-valuetext={time(min)}
                data-drag={drag === 'min' ? 'true' : undefined}
                style={{ left: (min / HOURS) * 100 + '%' }}
                onPointerDown={(event) => { event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); setDrag('min'); }}
                onPointerMove={(event) => { if (drag === 'min') updateRange(event.clientX, 'min'); }}
                onPointerUp={() => setDrag(null)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); setMin((v) => Math.max(0, v - 1)); }
                  if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); setMin((v) => Math.min(max - 1, v + 1)); }
                }}
              />
              <div
                className={styles.rangeThumb}
                role="slider"
                tabIndex={0}
                aria-label="结束时间"
                aria-valuemin={1}
                aria-valuemax={HOURS}
                aria-valuenow={max}
                aria-valuetext={time(max)}
                data-drag={drag === 'max' ? 'true' : undefined}
                style={{ left: (max / HOURS) * 100 + '%' }}
                onPointerDown={(event) => { event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); setDrag('max'); }}
                onPointerMove={(event) => { if (drag === 'max') updateRange(event.clientX, 'max'); }}
                onPointerUp={() => setDrag(null)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); setMax((v) => Math.max(min + 1, v - 1)); }
                  if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); setMax((v) => Math.min(HOURS, v + 1)); }
                }}
              />
            </div>
            <div className={styles.ends}><span>00:00</span><span>12:00</span><span>24:00</span></div>
            <p className={styles.note}>{rangeSummary}</p>
            <div className={styles.presets}>
              <button type="button" className={styles.preset} onClick={() => { setMin(9); setMax(18); }}>白天</button>
              <button type="button" className={styles.preset} onClick={() => { setMin(0); setMax(24); }}>全天</button>
              <button type="button" className={styles.preset} onClick={() => { setMin(18); setMax(23); }}>夜间</button>
            </div>
          </div>
        ) : null}

        {variant === 'stepped' ? (
          <div className={styles.block}>
            <div className={styles.stepPreview} style={{ fontSize: LEVELS[step].size + 'px' }}>
              山海之间，纸墨仍新。
            </div>
            <div className={styles.stepTrack}>
              <div className={styles.stepFill} style={{ width: (step / 3) * 100 + '%' }} />
              {LEVELS.map((level, index) => (
                <button
                  key={level.label}
                  type="button"
                  className={styles.stop}
                  data-on={step >= index ? 'true' : undefined}
                  aria-label={'字号 ' + level.label}
                  aria-pressed={step === index}
                  style={{ left: (index / 3) * 100 + '%' }}
                  onClick={() => setStep(index)}
                />
              ))}
            </div>
            <div className={styles.stepLabels}>
              {LEVELS.map((level, index) => (
                <button key={level.label} type="button" className={styles.stepLabel} data-on={step === index ? 'true' : undefined} onClick={() => setStep(index)}>
                  <span>{level.label}</span>
                  <em>{level.size}px</em>
                </button>
              ))}
            </div>
            <p className={styles.note}>只有四个落点，拖到中途会自动吸附。当前：{LEVELS[step].label}（第 {step + 1} 级）</p>
          </div>
        ) : null}

        {variant === 'elastic' ? (
          <div className={styles.block}>
            <div className={styles.readout}>
              <strong>{elastic}</strong><span>dB</span>
              <em>{elastic === 0 ? '静音' : elastic < 40 ? '适合独处阅读' : elastic < 80 ? '正常交谈音量' : '会有压迫感'}</em>
            </div>
            <div className={styles.hit} data-dragging={dragging ? 'true' : undefined}>
              <div className={styles.track}>
                <div className={styles.fill} style={{ width: elastic + '%' }} />
                <div
                  className={styles.thumb}
                  data-elastic="true"
                  data-dragging={dragging ? 'true' : undefined}
                  style={{ left: elastic + '%' }}
                ><i /></div>
              </div>
              <input
                className={styles.rangeInput}
                type="range"
                min={0}
                max={100}
                value={elastic}
                aria-label="环境音量"
                onChange={(event) => setElastic(Number(event.target.value))}
                onPointerDown={() => setDragging(true)}
                onPointerUp={() => {
                  setDragging(false);
                  setElastic((v) => Math.round(v / 10) * 10);
                }}
                onPointerCancel={() => setDragging(false)}
                onBlur={() => setDragging(false)}
              />
            </div>
            <div className={styles.ends}><span>0</span><span>50</span><span>100</span></div>
            <p className={styles.note}>{dragging ? '手指离开后，滑块会弹回最近的整十。' : '松手后带一点回弹，落点是整十。'}</p>
          </div>
        ) : null}

        {variant === 'ruler' ? (
          <div className={styles.block}>
            <div className={styles.readout}>
              <strong>{px}</strong><span>px</span>
              <em>画布宽度 · 每格 50px</em>
            </div>
            <div
              className={styles.ruler}
              ref={rulerRef}
              role="slider"
              tabIndex={0}
              aria-label="画布宽度"
              aria-valuemin={320}
              aria-valuemax={1920}
              aria-valuenow={px}
              aria-valuetext={px + ' 像素'}
              data-scrubbing={scrubbing ? 'true' : undefined}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                setScrubbing(true);
                updateRuler(event.clientX);
              }}
              onPointerMove={(event) => { if (scrubbing) updateRuler(event.clientX); }}
              onPointerUp={() => setScrubbing(false)}
              onPointerCancel={() => setScrubbing(false)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); setPx((v) => Math.max(320, v - 8)); }
                if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); setPx((v) => Math.min(1920, v + 8)); }
                if (event.key === 'Home') { event.preventDefault(); setPx(320); }
                if (event.key === 'End') { event.preventDefault(); setPx(1920); }
              }}
            >
              <div className={styles.rulerTicks} aria-hidden="true">
                {ticks.map((tick) => (
                  <span key={tick} data-major={tick % 4 === 0 ? 'true' : undefined}>
                    {tick % 4 === 0 ? <em>{320 + tick * 50}</em> : null}
                  </span>
                ))}
              </div>
              <div className={styles.needle} style={{ left: ((px - 320) / 1600) * 100 + '%' }}>
                <span className={styles.needleValue}>{px}</span>
              </div>
            </div>
            <div className={styles.artboard} aria-hidden="true">
              <div className={styles.artboardInner} style={{ width: 30 + ((px - 320) / 1600) * 70 + '%' }}>
                <span>预览</span>
              </div>
            </div>
            <p className={styles.note}>在刻度上拖动或按方向键，每次移动 8px。</p>
          </div>
        ) : null}
      </div>
      <div className={styles.rule} aria-hidden="true" />
    </div>
  );
}
