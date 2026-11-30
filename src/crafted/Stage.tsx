import type { CSSProperties, ReactNode } from 'react';
import { materialStyles } from './materials';
import styles from './Stage.module.css';

type StageProps = {
  tone: string;
  label?: string;
  sublabel?: string;
  children: ReactNode;
  capture?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function Stage({ tone, label, sublabel, children, capture = false, className = '', style }: StageProps) {
  return (
    <div
      className={`${styles.stage} ${capture ? styles.capture : ''} ${className}`}
      data-tone={tone}
      style={{ ...materialStyles[tone], ...style }}
    >
      <div className={styles.texture} aria-hidden="true" />
      {label ? (
        <div className={styles.hud}>
          <span className={styles.hudLabel}>{label}</span>
          <span className={styles.hudSub}>{sublabel}</span>
        </div>
      ) : null}
      <div className={styles.canvas}>{children}</div>
      <div className={styles.ticks} aria-hidden="true">
        <i /><i /><i /><i />
      </div>
    </div>
  );
}
