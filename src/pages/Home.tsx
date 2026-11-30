import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { Footer } from '../components/Footer/Footer';
import { Orb } from '../components/Orb/Orb';
import { SpecimenCard } from '../components/SpecimenCard/SpecimenCard';
import { useReducedMotion } from '../crafted/hooks';
import { routeStudies } from '../data/route';
import orbData from '../data/orb.json';
import { useI18n } from '../lib/i18n';
import { workCopy } from '../lib/copy';
import { formatCount, getSpecimen, libraries, specimenMeta, specimens } from '../lib/specimens';
import { GROUPS, groupForCategory, type GroupId } from '../lib/groups';
import type { Specimen } from '../lib/types';
import styles from './Home.module.css';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

const HOME_PICKS = [
  'crafted--cards-metric-card--hero--paper',
  'crafted--sections-feature-grid--bento--grid',
  'crafted--cards-project-card--editorial--paper',
  'crafted--type-variable-type--weight--paper',
  'crafted--motion-reorder-list--drag--paper',
  'crafted--surface-aurora--pointer--bloom',
  'crafted--navigation-tabs--underline--paper',
  'reactbits--magic-bento',
];

const GROUP_BLURB: Record<string, { zh: string; en: string }> = {
  type: { zh: '字重、节奏与可读性', en: 'Weight, rhythm and readability' },
  surface: { zh: '光、材质与空间', en: 'Light, material and space' },
  motion: { zh: '方向、落点与节奏', en: 'Direction, landing and pacing' },
  response: { zh: '控件、反馈与状态', en: 'Controls, feedback and state' },
  composition: { zh: '页面、图像与层级', en: 'Pages, images and hierarchy' },
};

const ATLAS_PICKS = [
  'crafted--type-variable-type--weight--paper',
  'crafted--motion-reorder-list--drag--paper',
  'crafted--surface-aurora--pointer--bloom',
  'crafted--navigation-tabs--underline--paper',
];

const cx = (...values: Array<string | false | undefined>) => values.filter(Boolean).join(' ');

const ORBIT_CELLS = orbData.cells as Array<{ id: string; category: string }>;
const ORBIT_TOTAL = ORBIT_CELLS.length;

const FEATURES = [
  'crafted--sections-hero--gallery--paper',
  'crafted--sections-feature-grid--bento--grid',
  'crafted--cards-project-card--image--paper',
];

function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: '180px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return { ref, inView };
}

function FeatureWork({ specimen, size, index }: { specimen: Specimen; size: 'lead' | 'side'; index: number }) {
  const { lang } = useI18n();
  const location = useLocation();
  const from = location.pathname + location.search;
  const copy = workCopy(specimen, lang);
  const reduced = useReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();
  const [live, setLive] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [ready, setReady] = useState(false);
  const [replay, setReplay] = useState(0);
  const isCrafted = specimen.origin === 'crafted';

  useEffect(() => {
    const query = window.matchMedia('(max-width: 760px)');
    const sync = () => setNarrow(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!inView || reduced || pinned || narrow) return;
    const timer = window.setTimeout(() => setLive(true), 700 + index * 250);
    return () => window.clearTimeout(timer);
  }, [inView, reduced, pinned, narrow, index]);

  useEffect(() => {
    if (!live) return;
    setReady(false);
    const fallback = window.setTimeout(() => setReady(true), 3200);
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; id?: string } | null;
      if (data?.type === 'preview-ready' && data.id === specimen.id) setReady(true);
    };
    window.addEventListener('message', onMessage);
    return () => {
      window.clearTimeout(fallback);
      window.removeEventListener('message', onMessage);
    };
  }, [live, replay, specimen.id]);

  const src = isCrafted
    ? BASE + '/craft-preview.html?id=' + encodeURIComponent(specimen.id) + '&capture=1&embed=1&fit=page&replay=' + replay
    : specimen.preview + '&theme=light&replay=' + replay;

  return (
    <article ref={ref} className={`${styles.feature} ${size === 'lead' ? styles.featureLead : styles.featureSide}`}>
      <div className={styles.featureMedia}>
        <Link to={'/s/' + specimen.id} state={{ from }} aria-label={(lang === 'zh' ? '打开作品：' : 'Open work: ') + copy.title} viewTransition style={{ viewTransitionName: 'specimen-' + specimen.id }}>
          <img src={specimen.thumb} alt="" loading={index === 0 ? 'eager' : 'lazy'} />
          {live ? (
            <iframe
              key={src}
              src={src}
              title={copy.title + (lang === 'zh' ? ' 实时预览' : ' live preview')}
              loading="lazy"
              tabIndex={-1}
              aria-hidden="true"
              onLoad={() => { if (!isCrafted) window.setTimeout(() => setReady(true), 400); }}
              style={{ opacity: ready ? 1 : 0 }}
            />
          ) : null}
          <span className={styles.featureBadge}>
            <i />
            {live && ready ? (lang === 'zh' ? '实时' : 'Live') : (lang === 'zh' ? '精选' : 'Featured')}
          </span>
        </Link>
        <button
          type="button"
          className={styles.featureReplay}
          onClick={() => { setPinned(true); setLive(true); setReplay((value) => value + 1); }}
          aria-label={lang === 'zh' ? '重播这件作品的动效' : 'Replay this work'}
        >
          ↻ <span>{lang === 'zh' ? '重播' : 'Replay'}</span>
        </button>
      </div>
      <div className={styles.featureText}>
        <div className={styles.featureMeta}>
          <span>{String(index + 1).padStart(2, '0')}</span>
          <span>{copy.category}</span>
          <span>{isCrafted ? (lang === 'zh' ? '手作' : 'Crafted') : specimen.libraryLabel}</span>
        </div>
        <h3><Link to={'/s/' + specimen.id} state={{ from }} viewTransition>{copy.title}</Link></h3>
        <p>{copy.description}</p>
        <Link to={'/s/' + specimen.id} state={{ from }} className={styles.featureOpen} viewTransition>
          {lang === 'zh' ? '打开标本' : 'Open specimen'} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

export function Home() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const { lang } = useI18n();
  const [filter, setFilter] = useState<GroupId>('all');
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [routeActive, setRouteActive] = useState(0);
  const [copied, setCopied] = useState(false);

  const picks = useMemo(() => HOME_PICKS.map(getSpecimen).filter(Boolean) as Specimen[], []);
  const features = useMemo(() => FEATURES.map(getSpecimen).filter(Boolean) as Specimen[], []);
  const atlasPicks = useMemo(() => ATLAS_PICKS.map(getSpecimen).filter(Boolean) as Specimen[], []);
  const routeSpecimens = useMemo(() => routeStudies.map((study) => getSpecimen(study.id)), []);
  const activeRouteSpecimen = routeSpecimens[routeActive] || picks[0];

  const groupCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const record of specimens) {
      const group = groupForCategory(record.category);
      counts[group] = (counts[group] || 0) + 1;
    }
    return counts;
  }, []);

  const orbitGroupCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cell of ORBIT_CELLS) {
      const group = groupForCategory(cell.category);
      counts[group] = (counts[group] || 0) + 1;
    }
    return counts;
  }, []);

  const defaultInspected = useMemo(() => {
    if (filter === 'all') return picks[0];
    const cell = ORBIT_CELLS.find((item) => groupForCategory(item.category) === filter);
    const preferred = picks.find((item) => groupForCategory(item.category) === filter);
    return (cell ? getSpecimen(cell.id) : undefined) || preferred || specimens.find((item) => groupForCategory(item.category) === filter);
  }, [filter, picks]);

  const inspected = (inspectedId ? getSpecimen(inspectedId) : undefined) || defaultInspected;
  const inspectedCopy = inspected ? workCopy(inspected, lang) : null;

  const libraryRows = useMemo(
    () => Object.keys(libraries).map((key) => ({
      key,
      ...libraries[key],
      count: specimenMeta.libraries[key] || 0,
      sample: specimens.find((record) => record.library === key && record.origin === 'source'),
    })),
    [],
  );

  const copyInstall = async () => {
    const command = 'git clone https://github.com/Miyan0Shiho/crafted-atlas.git\ncd crafted-atlas\npnpm install\npnpm dev';
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={styles.home}>
      <section className={styles.hero} id="top">
        <div className={styles.heroBg} aria-hidden="true" />
        <div className={styles.heroGrain} aria-hidden="true" />
        <Header variant="hero" />
        <div className={`wrap ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>
              {lang === 'zh' ? '界面行为图鉴 · 第 01 卷' : 'A field guide to interface behaviour · Vol. 01'}
            </p>
            <h1 className={styles.heroTitle}>
              {lang === 'zh' ? <>先看它<br />怎么回应。</> : <>See how<br />it answers.</>}
            </h1>
            <p className={styles.heroLede}>
              {lang === 'zh'
                ? <>球体上是 {formatCount(ORBIT_TOTAL)} 件精选作品。拖动、悬停或筛选，下面就会展开当前那一件；全部 {formatCount(specimenMeta.total)} 件都能点开。</>
                : <>The sphere holds {formatCount(orbitCount())} selected works. Drag, hover or filter and the current piece opens below. All {formatCount(specimenMeta.total)} specimens open and run.</>}
            </p>
            <div className={styles.heroActions}>
              <Link to="/atlas" className="btn">{lang === 'zh' ? '浏览全部作品' : 'Browse the atlas'} <span aria-hidden="true">↗</span></Link>
              <Link to="/route" className={styles.heroLink}>{lang === 'zh' ? '先走十条路径' : 'Take the ten-stop route'} <span aria-hidden="true">→</span></Link>
            </div>
            <div className={styles.heroStats}>
              <span><b>{formatCount(specimenMeta.crafted)}</b>{lang === 'zh' ? ' 件手作' : ' crafted'}</span>
              <span><b>{formatCount(specimenMeta.source)}</b>{lang === 'zh' ? ' 件来源重写' : ' rewritten'}</span>
              <span><b>07</b>{lang === 'zh' ? ' 个开源库' : ' libraries'}</span>
            </div>
          </div>

          <div className={styles.orbStage}>
            <div className={styles.orbBar}>
              <span className={styles.orbLabel}>
                {filter === 'all'
                  ? `${lang === 'zh' ? '精选球体' : 'Selected sphere'} · ${formatCount(ORBIT_TOTAL)}`
                  : `${GROUPS.find((item) => item.id === filter)?.[lang === 'zh' ? 'zh' : 'en']} · ${lang === 'zh' ? '命中' : 'on sphere'} ${formatCount(orbitGroupCounts[filter] || 0)}`}
              </span>
              <div className={styles.groupTabs} role="group" aria-label={lang === 'zh' ? '按问题筛选球体' : 'Filter the sphere'}>
                {GROUPS.map((group) => (
                  <button
                    key={group.id}
                    type="button"
                    className={styles.groupTab}
                    aria-pressed={filter === group.id}
                    onClick={() => { setFilter(group.id); setInspectedId(null); }}
                  >
                    {group[lang === 'zh' ? 'zh' : 'en']}
                    {group.id !== 'all' ? <small>{formatCount(orbitGroupCounts[group.id] || 0)}</small> : null}
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.orbCanvas}>
              <Orb onOpen={(id) => navigate('/s/' + id)} onInspect={(id) => { if (id) setInspectedId(id); }} reduced={reduced} filter={filter} />
            </div>
          </div>
        </div>

        <div className={`wrap ${styles.lensWrap}`}>
          <div className={styles.lens} aria-live="polite">
            <div className={styles.lensThumb} key={inspected?.id || 'empty'}>
              {inspected ? <img src={inspected.thumb} alt="" /> : null}
            </div>
            <div className={styles.lensText} key={(inspected?.id || 'empty') + '-text'}>
              <span className={styles.lensKicker}>
                {inspectedCopy ? `${inspectedCopy.category} · ${inspectedCopy.kicker.split(' · ')[1]}` : (lang === 'zh' ? '悬停球体查看' : 'Hover the sphere')}
              </span>
              <b>{inspectedCopy?.title || (lang === 'zh' ? '选一件开始' : 'Pick one to begin')}</b>
              <p>{inspectedCopy?.description || (lang === 'zh' ? '拖动球体转动，靠近卡片会停住并在这里展开。' : 'Drag to turn the sphere; approaching a card settles it and opens it here.')}</p>
            </div>
            <div className={styles.lensAction}>
              {inspected ? (
                <Link to={'/s/' + inspected.id} state={{ from: '/' }} className="btn btn--sm" viewTransition>
                  {lang === 'zh' ? '打开标本' : 'Open specimen'} <span aria-hidden="true">→</span>
                </Link>
              ) : null}
              <span className={styles.lensHint}>{lang === 'zh' ? '拖动 · 悬停 · 点击' : 'Drag · Hover · Click'}</span>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.featuresSection} id="works">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <div>
              <span className="eyebrow">{lang === 'zh' ? '01 / 先看完整作品' : '01 / Complete works first'}</span>
              <h2>{lang === 'zh' ? <>不是控件，<br />是一页完整的界面。</> : <>Not a control.<br />A complete screen.</>}</h2>
            </div>
            <div className={styles.sectionSide}>
              <p>{lang === 'zh'
                ? '每件作品先给出它所在的场景：标题、图片、数据和下一步动作一起成立。列表里的预览会动，点开再真正操作。'
                : 'Each work arrives inside its scene: headline, image, data and next action hold together. Previews move in the list; open one to operate it.'}</p>
              <Link to="/atlas" className="link-arrow">{lang === 'zh' ? '看全部作品' : 'See all works'} <span aria-hidden="true">→</span></Link>
            </div>
          </div>
          <div className={styles.featureGrid}>
            {features.map((specimen, index) => (
              <FeatureWork key={specimen.id} specimen={specimen} size={index === 0 ? 'lead' : 'side'} index={index} />
            ))}
          </div>
        </div>
      </section>

      <section className={styles.browseSection} id="browse">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <div>
              <span className="eyebrow">{lang === 'zh' ? '02 / 从问题开始' : '02 / Start with a question'}</span>
              <h2>{lang === 'zh' ? '你现在想解决什么？' : 'What are you solving now?'}</h2>
            </div>
            <p className={styles.sectionSideText}>{lang === 'zh'
              ? '按用途而不是按组件名找。每一类都给出这个方向最值得先看的作品。'
              : 'Browse by intent instead of component names. Each direction leads with the work worth seeing first.'}</p>
          </div>
          <div className={styles.groupGrid}>
            {GROUPS.filter((group) => group.id !== 'all').map((group, index) => {
              const count = groupCounts[group.id] || 0;
              const sample = picks.find((item) => groupForCategory(item.category) === group.id)
                || specimens.find((item) => groupForCategory(item.category) === group.id);
              const sampleCopy = sample ? workCopy(sample, lang) : null;
              return (
                <Link key={group.id} to={'/atlas?group=' + group.id} className={styles.groupCard}>
                  <span className={styles.groupNo}>{String(index + 1).padStart(2, '0')}</span>
                  <span className={styles.groupName}>{group[lang === 'zh' ? 'zh' : 'en']}</span>
                  <span className={styles.groupEn}>{GROUP_BLURB[group.id]?.[lang === 'zh' ? 'zh' : 'en']}</span>
                  <span className={styles.groupCount}>{lang === 'zh' ? '全站 ' : 'In the atlas: '}{formatCount(count)} {lang === 'zh' ? '件' : 'works'}</span>
                  <span className={styles.groupSample}>{sampleCopy?.title}</span>
                  <span className={styles.groupArrow} aria-hidden="true">↗</span>
                </Link>
              );
            })}
            <Link to="/atlas" className={cx(styles.groupCard, styles.groupAll)}>
              <span className={styles.groupNo}>06</span>
              <span className={styles.groupName}>{lang === 'zh' ? '全部' : 'All'}</span>
              <span className={styles.groupCount}>{formatCount(specimenMeta.total)} {lang === 'zh' ? '件' : 'works'}</span>
              <span className={styles.groupSample}>{lang === 'zh' ? '从全量图鉴开始' : 'Start from the full atlas'}</span>
              <span className={styles.groupArrow} aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.atlasSection} id="atlas">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <div>
              <span className="eyebrow">{lang === 'zh' ? '03 / 全量图鉴' : '03 / The atlas'}</span>
              <h2>{lang === 'zh' ? '每一件都能点开。' : 'Every piece opens.'}</h2>
            </div>
            <div className={styles.sectionSide}>
              <p>{lang === 'zh'
                ? '悬停预览动效，点击进入真实组件。缩略图只负责辨认，运动本身在列表里就能看到。'
                : 'Hover to preview the motion; open to use the real component. The thumbnail is only for recognition.'}</p>
              <Link to="/atlas" className="link-arrow">{lang === 'zh' ? '进入图鉴' : 'Enter the atlas'} <span aria-hidden="true">→</span></Link>
            </div>
          </div>
          <div className={styles.atlasGrid}>
            {atlasPicks.map((specimen, index) => <SpecimenCard key={specimen.id} specimen={specimen} index={index} />)}
          </div>
        </div>
      </section>

      <section className={styles.routeSection} id="route">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <div>
              <span className="eyebrow">{lang === 'zh' ? '04 / 十条路径' : '04 / Ten studies'}</span>
              <h2>{lang === 'zh' ? '十件，走一遍。' : 'Ten works, one route.'}</h2>
            </div>
            <p className={styles.sectionSideText}>{lang === 'zh'
              ? '如果不知道从哪开始，就按字、质、动、应、构走。每一站都能直接操作。'
              : 'If you do not know where to start, follow type, surface, motion, response and composition. Every stop is operable.'}</p>
          </div>
          <div className={styles.routeGrid}>
            <div className={styles.routePreview}>
              {activeRouteSpecimen ? (
                <>
                  <Link to={'/s/' + activeRouteSpecimen.id} className={styles.routePreviewMedia} viewTransition>
                    <img src={activeRouteSpecimen.thumb} alt="" />
                    <span>{lang === 'zh' ? routeStudies[routeActive].chapter : routeStudies[routeActive].chapterEn}</span>
                  </Link>
                  <div className={styles.routePreviewText}>
                    <b>{lang === 'zh' ? routeStudies[routeActive].title : routeStudies[routeActive].en}</b>
                    <p>{lang === 'zh' ? routeStudies[routeActive].note : routeStudies[routeActive].noteEn}</p>
                    <span>{lang === 'zh' ? routeStudies[routeActive].instruction : routeStudies[routeActive].instructionEn}</span>
                  </div>
                </>
              ) : null}
            </div>
            <div className={styles.routeList}>
              {routeStudies.map((study, index) => (
                <Link
                  key={study.id}
                  to={'/s/' + study.id}
                  className={`${styles.routeRow} ${index === routeActive ? styles.routeRowActive : ''}`}
                  onMouseEnter={() => setRouteActive(index)}
                  onFocus={() => setRouteActive(index)}
                  state={{ from: '/route' }}
                  viewTransition
                >
                  <span className={styles.routeNo}>{study.no}</span>
                  <span className={styles.routeChapter}>{lang === 'zh' ? study.chapter : study.chapterEn}</span>
                  <span className={styles.routeTitle}>{lang === 'zh' ? study.title : study.en}</span>
                  <span className={styles.routeArrow} aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.sourcesSection} id="sources">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <div>
              <span className="eyebrow">{lang === 'zh' ? '05 / 来源' : '05 / Sources'}</span>
              <h2>{lang === 'zh' ? '七个库，读过也重写过。' : 'Seven libraries, read and rewritten.'}</h2>
            </div>
            <p className={styles.sectionSideText}>{lang === 'zh'
              ? '保留库名、许可证和原件链接。重写的是样式、键盘路径与窄屏，不是把别人的作品换色署名。'
              : 'Library names, licenses and original links stay. What we rewrote is styling, keyboard paths and narrow screens, not attribution.'}</p>
          </div>
          <div className={styles.libraryList}>
            {libraryRows.map((lib, index) => (
              <Link to={'/atlas?library=' + lib.key} className={styles.libraryRow} key={lib.key}>
                <span className={styles.libraryNo}>{String(index + 1).padStart(2, '0')}</span>
                <span className={styles.libraryName}>{lib.label}</span>
                <span className={styles.libraryCount}>{formatCount(lib.count)} {lang === 'zh' ? '件' : 'works'}</span>
                <span className={styles.libraryLicense}>{lib.license}</span>
                <span className={styles.librarySample}>{lib.sample ? workCopy(lib.sample, lang).title : '—'}</span>
                <span className={styles.libraryArrow} aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
          <div className={styles.sourcesFoot}>
            <p>{lang === 'zh'
              ? 'React Bits 使用 MIT + Commons Clause；其余来源为 MIT。完整声明在 THIRD_PARTY_NOTICES。'
              : 'React Bits uses MIT + Commons Clause; the rest are MIT. Full notices live in THIRD_PARTY_NOTICES.'}</p>
            <Link to="/sources" className="link-arrow">{lang === 'zh' ? '来源与重写记录' : 'Sources and rewrite notes'} <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      <section className={styles.take} id="take">
        <div className="wrap">
          <div className={styles.takeGrid}>
            <div>
              <span className="eyebrow">{lang === 'zh' ? '06 / 拿来用' : '06 / Take it'}</span>
              <h2>{lang === 'zh' ? <>克隆、运行、<br />拿走一件。</> : <>Clone it.<br />Run it. Take one.</>}</h2>
              <p className={styles.takeNote}>{lang === 'zh'
                ? '代码、提示词和交互说明都在仓库里。MIT 授权；第三方来源保留各自的许可证。'
                : 'Code, prompts and interaction notes live in the repo. MIT licensed; third-party sources keep their own licenses.'}</p>
              <div className={styles.takeLinks}>
                <a className="btn" href="https://github.com/Miyan0Shiho/crafted-atlas" target="_blank" rel="noreferrer">GitHub ↗</a>
                <Link className="link-arrow" to="/about">{lang === 'zh' ? '先看做法' : 'Read the method'} <span aria-hidden="true">→</span></Link>
              </div>
            </div>
            <div className={styles.install}>
              <div className={styles.installBar}>
                <span>QUICK START</span>
                <button type="button" onClick={copyInstall}>{copied ? (lang === 'zh' ? '已复制' : 'Copied') : (lang === 'zh' ? '复制命令' : 'Copy')}</button>
              </div>
              <pre>{'git clone https://github.com/Miyan0Shiho/crafted-atlas.git\ncd crafted-atlas\npnpm install\npnpm dev'}</pre>
              <div className={styles.installMeta}>Node 20+ · Vite · React 19 · no backend</div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function orbitCount() {
  return 280;
}