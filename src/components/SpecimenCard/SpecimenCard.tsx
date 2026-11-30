import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Specimen } from '../../lib/types';
import styles from './SpecimenCard.module.css';

type Props = {
  specimen: Specimen;
  index?: number;
  compact?: boolean;
  onHover?: (specimen: Specimen | null) => void;
};

export function SpecimenCard({ specimen, index, compact = false, onHover }: Props) {
  const [broken, setBroken] = useState(false);
  return (
    <Link
      to={`/s/${specimen.id}`}
      className={`${styles.card} ${compact ? styles.compact : ''}`}
      onMouseEnter={() => onHover?.(specimen)}
      onMouseLeave={() => onHover?.(null)}
      onFocus={() => onHover?.(specimen)}
      onBlur={() => onHover?.(null)}
      aria-label={`打开标本：${specimen.title}`}
    >
      <div className={styles.top}>
        <span className={styles.no}>{String(specimen.no).padStart(4, '0')}</span>
        <span className={`${styles.origin} ${specimen.origin === 'crafted' ? styles.crafted : styles.source}`}>
          {specimen.originLabel}
        </span>
      </div>
      <div className={styles.media} data-category={specimen.category}>
        {!broken ? (
          <img
            src={specimen.thumb}
            alt=""
            loading={index !== undefined && index < 8 ? 'eager' : 'lazy'}
            onError={() => setBroken(true)}
            draggable={false}
          />
        ) : (
          <div className={styles.fallback} aria-hidden="true">
            <span>{specimen.categoryTitle}</span>
            <b>{specimen.title}</b>
            <i />
          </div>
        )}
        <span className={styles.view}>VIEW ↗</span>
      </div>
      <div className={styles.foot}>
        <h3>{specimen.title}</h3>
        <p>
          <span>{specimen.familyTitle}</span>
          <span className={styles.dot}>·</span>
          <span>{specimen.subtitle || specimen.materialLabel}</span>
        </p>
      </div>
    </Link>
  );
}
