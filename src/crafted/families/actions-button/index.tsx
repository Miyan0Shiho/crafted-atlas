import { useEffect, useRef, useState } from 'react';
import type { CraftedProps } from '../../types';
import { usePointer } from '../../hooks';
import styles from './index.module.css';

const LABELS: Record<string, { title: string; hint: string }> = {
  solid: { title: '发布版本', hint: '点击即发布，按钮给出一次明确的回执。' },
  outline: { title: '查看变更', hint: '描边把重量留给文字，边界仍然清楚。' },
  magnetic: { title: '靠近我', hint: '指针靠近时，按钮向指针让出一点位置。' },
  hold: { title: '按住发布', hint: '必须持续按住 0.9 秒，误触不会发生。' },
  split: { title: '拆开看看', hint: '悬停时按钮从中间分开，露出下面的动作。' },
};

export default function Button({ variant, tone, reduced, seed }: CraftedProps) {
  const { ref, pointer } = usePointer<HTMLDivElement>();
  const [state, setState] = useState<'idle' | 'active' | 'done'>('idle');
  const [progress, setProgress] = useState(0);
  const holdTimer = useRef<number | null>(null);
  const holdStart = useRef(0);
  const label = LABELS[variant] || LABELS.solid;

  useEffect(() => {
    if (state !== 'done') return;
    const timer = window.setTimeout(() => setState('idle'), 1400);
    return () => window.clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    return () => {
      if (holdTimer.current) window.cancelAnimationFrame(holdTimer.current);
    };
  }, []);

  const activate = () => {
    if (variant === 'hold') return;
    setState('active');
    window.setTimeout(() => setState('done'), 220);
  };

  const startHold = () => {
    if (variant !== 'hold' || state === 'done') return;
    holdStart.current = performance.now();
    setState('active');
    const tick = () => {
      const elapsed = performance.now() - holdStart.current;
      const next = Math.min(1, elapsed / 900);
      setProgress(next);
      if (next >= 1) {
        setState('done');
        setProgress(0);
        return;
      }
      holdTimer.current = window.requestAnimationFrame(tick);
    };
    holdTimer.current = window.requestAnimationFrame(tick);
  };

  const stopHold = () => {
    if (variant !== 'hold') return;
    if (holdTimer.current) window.cancelAnimationFrame(holdTimer.current);
    holdTimer.current = null;
    if (state !== 'done') {
      setState('idle');
      setProgress(0);
    }
  };

  const magnet = variant === 'magnetic' && pointer.active && !reduced
    ? { transform: `translate3d(${(pointer.x - 0.5) * 18}px, ${(pointer.y - 0.5) * 14}px, 0)` }
    : undefined;

  return (
    <div className={styles.root} ref={ref} data-variant={variant} data-tone={tone}>
      <div className={styles.meta}>
        <span>ACTION / {label.title}</span>
        <span className={styles.counter}>{String(seed).padStart(2, '0')} · {tone}</span>
      </div>

      <button
        type="button"
        className={`${styles.button} ${styles[variant] || ''} ${state === 'done' ? styles.done : ''}`}
        style={magnet}
        onClick={activate}
        onPointerDown={startHold}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onKeyDown={(event) => {
          if (variant === 'hold' && (event.key === ' ' || event.key === 'Enter')) {
            event.preventDefault();
            startHold();
          }
        }}
        onKeyUp={(event) => {
          if (variant === 'hold' && (event.key === ' ' || event.key === 'Enter')) stopHold();
        }}
        aria-label={label.title}
      >
        <span className={styles.halves} aria-hidden="true">
          <span className={styles.halfLeft} />
          <span className={styles.halfRight} />
        </span>
        <span className={styles.label}>
          {state === 'done' ? '已发布' : state === 'active' && variant === 'hold' ? '继续按住' : label.title}
        </span>
        <span className={styles.arrow} aria-hidden="true">↗</span>
        {variant === 'hold' ? (
          <span className={styles.holdTrack} aria-hidden="true">
            <span style={{ transform: `scaleX(${progress})` }} />
          </span>
        ) : null}
      </button>

      <p className={styles.hint}>{state === 'done' ? '回执到达。1.4 秒后回到可操作状态。' : label.hint}</p>
      <div className={styles.rule} aria-hidden="true" />
    </div>
  );
}
