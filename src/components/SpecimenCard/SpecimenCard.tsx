import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { Specimen } from '../../lib/types';
import { useI18n } from '../../lib/i18n';
import { useReducedMotion } from '../../crafted/hooks';
import { workCopy } from '../../lib/copy';
import styles from './SpecimenCard.module.css';

type Props = {
  specimen: Specimen;
  index?: number;
  compact?: boolean;
  auto?: boolean;
  onHover?: (specimen: Specimen | null) => void;
};

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function SpecimenCard({ specimen, index, compact = false, auto = false, onHover }: Props) {
  const { lang } = useI18n();
  const reducedMotion = useReducedMotion();
  const location = useLocation();
  const from = location.pathname + location.search;
  const copy = workCopy(specimen, lang);
  const [broken, setBroken] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [delayPassed, setDelayPassed] = useState(false);
  const [inView, setInView] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [replay, setReplay] = useState(0);
  const timer = useRef<number | null>(null);
  const fallback = useRef<number | null>(null);
  const cardRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 760px)');
    const sync = () => setNarrow(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const wantsLive = pinned || (!reducedMotion && !narrow && (hovering || focused || (auto && inView)));
  const showLive = wantsLive && delayPassed && !broken;
  const isCrafted = specimen.origin === 'crafted';
  const pageMode = ['sections', 'cards', 'data'].includes(specimen.category);

  useEffect(() => {
    if (!wantsLive) {
      setDelayPassed(false);
      setLoaded(false);
      return;
    }
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDelayPassed(true), hovering ? 180 : 480);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [wantsLive, hovering]);

  useEffect(() => {
    if (!cardRef.current) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: '120px' });
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setLoaded(false);
  }, [replay]);

  useEffect(() => {
    if (!showLive || specimen.origin === 'crafted' || !pageMode || !frameRef.current) return;
    const fit = () => {
      const width = frameRef.current?.clientWidth || 0;
      if (width) setScale(Math.min(1, Math.max(0.18, width / 1280)));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(frameRef.current);
    return () => observer.disconnect();
  }, [showLive, specimen.origin, pageMode]);

  useEffect(() => {
    if (!showLive) return;
    if (fallback.current) window.clearTimeout(fallback.current);
    fallback.current = window.setTimeout(() => setLoaded(true), 3200);
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; id?: string } | null;
      if (data?.type === 'preview-ready' && data.id === specimen.id) setLoaded(true);
    };
    window.addEventListener('message', onMessage);
    return () => {
      if (fallback.current) window.clearTimeout(fallback.current);
      window.removeEventListener('message', onMessage);
    };
  }, [showLive, specimen.id]);

  const previewSrc = isCrafted
    ? BASE + '/craft-preview.html?id=' + encodeURIComponent(specimen.id) + '&capture=1&embed=1' + (pageMode ? '&fit=page' : '') + '&replay=' + replay
    : specimen.preview + '&theme=light&replay=' + replay;

  const origin = lang === 'zh'
    ? (isCrafted ? '手作' : '来源')
    : (isCrafted ? 'Crafted' : 'Source');

  return (
    <article
      ref={cardRef}
      className={`${styles.card} ${compact ? styles.compact : ''} ${showLive ? styles.hasLive : ''}`}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') {
          setHovering(true);
          onHover?.(specimen);
        }
      }}
      onPointerLeave={() => { setHovering(false); onHover?.(null); }}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setFocused(false);
      }}
    >
      <div className={styles.mediaWrap}>
        <Link
          to={'/s/' + specimen.id}
          state={{ from }}
          className={styles.media}
          style={{ viewTransitionName: 'specimen-' + specimen.id }}
          aria-label={(lang === 'zh' ? '打开标本：' : 'Open specimen: ') + copy.title}
          viewTransition
        >
          {!broken ? (
            <img
              src={specimen.thumb}
              alt=""
              loading={index !== undefined && index < 6 ? 'eager' : 'lazy'}
              onError={() => setBroken(true)}
              draggable={false}
              className={loaded ? styles.thumbDim : ''}
            />
          ) : (
            <div className={styles.fallback} aria-hidden="true">
              <span>{copy.category}</span>
              <b>{copy.title}</b>
              <i />
            </div>
          )}
          {showLive ? (
            specimen.origin === 'source' && pageMode ? (
              <div ref={frameRef} className={styles.sourceFrame}>
                <iframe
                  key={previewSrc}
                  className={`${styles.iframe} ${loaded ? styles.iframeIn : ''}`}
                  style={{ width: 1280, height: 800, transform: 'scale(' + scale + ')', transformOrigin: 'top left' }}
                  src={previewSrc}
                  title={copy.title + (lang === 'zh' ? ' 动效预览' : ' motion preview')}
                  loading="lazy"
                  tabIndex={-1}
                  onLoad={() => window.setTimeout(() => setLoaded(true), 400)}
                />
              </div>
            ) : (
              <iframe
                key={previewSrc}
                className={`${styles.iframe} ${loaded ? styles.iframeIn : ''}`}
                src={previewSrc}
                title={copy.title + (lang === 'zh' ? ' 动效预览' : ' motion preview')}
                loading="lazy"
                tabIndex={-1}
                aria-hidden="true"
              />
            )
          ) : null}
          <span className={styles.liveState} aria-hidden="true">
            <i />
            {showLive && loaded ? (lang === 'zh' ? '实时' : 'Live') : (lang === 'zh' ? '动效' : 'Motion')}
          </span>
          <span className={styles.view} aria-hidden="true">{lang === 'zh' ? '打开 ↗' : 'Open ↗'}</span>
        </Link>
        <button
          type="button"
          className={styles.play}
          aria-label={showLive ? (lang === 'zh' ? '重新播放动效' : 'Replay motion') : (lang === 'zh' ? '播放动效' : 'Play motion')}
          onClick={() => {
            if (!showLive) {
              setPinned(true);
              setDelayPassed(true);
            } else {
              setReplay((value) => value + 1);
              setLoaded(false);
            }
          }}
        >
          <span aria-hidden="true">{showLive ? '↻' : '▶'}</span>
          <span className={styles.playText}>{showLive ? (lang === 'zh' ? '重播' : 'Replay') : (lang === 'zh' ? '动效' : 'Motion')}</span>
        </button>
      </div>

      <div className={styles.foot}>
        <div className={styles.meta}>
          <span className={styles.no}>{String(specimen.no).padStart(4, '0')}</span>
          <span className={isCrafted ? styles.crafted : styles.source}>{origin}</span>
          <span className={styles.dot}>·</span>
          <span className={styles.kind}>{copy.category} · {copy.material}</span>
        </div>
        <h3><Link to={'/s/' + specimen.id} state={{ from }} viewTransition>{copy.title}</Link></h3>
        <p className={styles.desc}>{copy.description}</p>
      </div>
    </article>
  );
}