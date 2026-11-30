import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { Footer } from '../components/Footer/Footer';
import { Orb } from '../components/Orb/Orb';
import { SpecimenCard } from '../components/SpecimenCard/SpecimenCard';
import { useReducedMotion } from '../crafted/hooks';
import { routeStudies } from '../data/route';
import { formatCount, getSpecimen, libraries, specimenMeta, specimens } from '../lib/specimens';
import type { Specimen } from '../lib/types';
import styles from './Home.module.css';

const FAMILY_COUNT = Math.round(specimenMeta.crafted / 10);
const TICKER = [
  formatCount(specimenMeta.crafted) + ' CRAFTED EDITIONS',
  formatCount(specimenMeta.source) + ' REWRITTEN SOURCE COMPONENTS',
  '7 OPEN-SOURCE LIBRARIES',
  FAMILY_COUNT + ' FAMILIES',
  '13 CATEGORIES',
  formatCount(specimenMeta.total) + ' RUNNING SPECIMENS',
  'NO TEMPLATES',
];

const HOME_PICKS = [
  'crafted--actions-button--solid--paper',
  'reactbits--aurora',
  'crafted--type-variable-type--weight--paper',
  'cult-ui--distorted-glass',
  'crafted--surface-aurora--pointer--bloom',
  'kokonut--card-stack',
  'crafted--motion-reorder-list--drag--paper',
  'crafted--ai-approval--diff--noir',
];

export function Home() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [activeRoute, setActiveRoute] = useState(0);
  const [copied, setCopied] = useState(false);
  const picks = useMemo(() => HOME_PICKS.map(getSpecimen).filter(Boolean) as Specimen[], []);
  const route = routeStudies[activeRoute];
  const routeSpecimen = getSpecimen(route.id);
  const libraryRows = useMemo(
    () => Object.keys(libraries).map((key) => {
      const lib = libraries[key];
      const sample = specimens.find((record) => record.library === key && record.origin === 'source');
      return { key, ...lib, count: specimenMeta.libraries[key] || 0, sample };
    }),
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
        <Orb onOpen={(id) => navigate(`/s/${id}`)} reduced={reduced} />
        <div className={styles.heroShade} aria-hidden="true" />
        <Header variant="hero" />
        <div className={`wrap ${styles.heroContent}`}>
          <div className={styles.heroCopy}>
            <p className="eyebrow eyebrow--light">A FIELD GUIDE TO INTERFACES THAT MOVE · VOL. 01</p>
            <h1 className={styles.heroTitle}>别只看它<br />长什么样。</h1>
            <p className={styles.heroAnswer}><span aria-hidden="true" />看它怎么回应。</p>
            <p className={styles.heroLede}>
              {formatCount(specimenMeta.total)} 件界面标本。{formatCount(specimenMeta.crafted)} 件由 crafted-design 从零做出来的版本，{formatCount(specimenMeta.source)} 件把 7 个开源库重写、补齐键盘与减少动态之后留下的标本。拖动球体，点开一件。
            </p>
            <div className={styles.heroActions}>
              <Link to="/atlas" className="btn btn--light">进入图鉴 <span aria-hidden="true">↗</span></Link>
              <Link to="/route" className={styles.heroLink}>先看十条路径 <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </div>
        <aside className={styles.heroRail} aria-label="站点数据">
          <span><b>{formatCount(specimenMeta.total)}</b> SPECIMENS</span>
          <span><b>{formatCount(specimenMeta.crafted)}</b> CRAFTED</span>
          <span><b>{formatCount(specimenMeta.source)}</b> REWRITTEN</span>
          <span><b>07</b> SOURCES</span>
        </aside>
        <div className={styles.heroFoot}>
          <span>SCROLL TO ENTER</span>
          <i aria-hidden="true" />
          <span>SHANGHAI · 2026</span>
        </div>
      </section>

      <div className={styles.ticker} aria-hidden="true">
        <div className={styles.tickerTrack}>
          {[0, 1].map((copy) => (
            <div className={styles.tickerGroup} key={copy}>
              {TICKER.map((item) => (
                <span key={item}><i />{item}</span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className={`section paper-section ${styles.manifesto}`}>
        <div className="wrap">
          <div className={styles.manifestoTop}>
            <span className="eyebrow">01 / MANIFESTO</span>
            <span className="eyebrow">不是目录，是行为</span>
          </div>
          <div className={styles.manifestoGrid}>
            <h2 className={styles.manifestoTitle}>
              这不是<br />一个组件库<span className={styles.blueDot}>。</span>
            </h2>
            <div className={styles.manifestoCopy}>
              <p>
                它是一张可以转动、点开、拿走的行为地图。我们把界面拆成「字 / 质 / 动 / 应」四类问题，把回答做成能运行、能调参、能复制代码的标本。
              </p>
              <p>
                {formatCount(specimenMeta.crafted)} 件手作版本来自 {FAMILY_COUNT} 个组件族；{formatCount(specimenMeta.source)} 件来源组件来自 React Bits、Cult UI、SmoothUI、Magic UI、Kokonut UI、Motion Primitives 与 Motif。不是搬运，而是重排、重写、补上键盘与减少动态。
              </p>
              <Link to="/about" className="link-arrow">读方法 <span aria-hidden="true">→</span></Link>
            </div>
            <div className={styles.stats}>
              {[
                [formatCount(specimenMeta.total), '运行中的标本', 'SPECIMENS'],
                [formatCount(specimenMeta.crafted), '手作版本', 'CRAFTED'],
                [formatCount(specimenMeta.source), '重写来源', 'REWRITTEN'],
                ['07', '开源库', 'SOURCES'],
              ].map(([value, label, en]) => (
                <div className={styles.stat} key={en}>
                  <b>{value}</b>
                  <span>{label}<small>{en}</small></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={`section ${styles.route}`} id="route">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <div>
              <span className="eyebrow">02 / THE ROUTE</span>
              <h2 className={styles.sectionTitle}>先看十件。</h2>
            </div>
            <p className={styles.sectionNote}>十条路径，不是十个页面。每一件都直接可操作；点开之后有代码、提示词和实现说明。</p>
          </div>
          <div className={styles.routeGrid}>
            <div className={styles.routeList}>
              {routeStudies.map((study, index) => {
                const specimen = getSpecimen(study.id);
                return (
                  <Link
                    key={study.id}
                    to={`/s/${study.id}`}
                    className={`${styles.routeItem} ${index === activeRoute ? styles.routeActive : ''}`}
                    onMouseEnter={() => setActiveRoute(index)}
                    onFocus={() => setActiveRoute(index)}
                  >
                    <span className={styles.routeNo}>{study.no}</span>
                    <span className={styles.routeChapter}>{study.chapter} / {study.chapterEn}</span>
                    <span className={styles.routeTitle}>{study.title}</span>
                    <span className={styles.routeEn}>{study.en}</span>
                    {specimen ? <img className={styles.routeThumb} src={specimen.thumb} alt="" loading="lazy" onError={(event) => { event.currentTarget.style.opacity = '0'; }} /> : null}
                    <span className={styles.routeArrow} aria-hidden="true">↗</span>
                  </Link>
                );
              })}
            </div>
            <aside className={styles.routePreview} aria-live="polite">
              <div className={styles.previewStage}>
                <div className={styles.previewFallback} aria-hidden="true">
                  <span>{route.chapter}</span>
                  <b>{route.title}</b>
                </div>
                {routeSpecimen ? (
                  <img
                    key={route.id}
                    src={routeSpecimen.thumb}
                    alt=""
                    onError={(event) => { event.currentTarget.style.opacity = '0'; }}
                  />
                ) : null}
                <div className={styles.previewInfo}>
                  <div>
                    <span>{route.no} / {route.chapterEn}</span>
                    <b>{route.title}</b>
                  </div>
                  <span className={styles.previewOpen}>OPEN ↗</span>
                </div>
              </div>
              <p className={styles.previewNote}>{route.note}</p>
              <div className={styles.previewMeta}>
                <span>{route.instruction}</span>
                <span>{routeSpecimen?.origin === 'crafted' ? 'CRAFTED' : 'SOURCE'}</span>
              </div>
            </aside>
          </div>
          <div className={styles.routeFoot}>
            <Link to="/route" className="link-arrow">走完整条路径 <span aria-hidden="true">→</span></Link>
            <span className="eyebrow">10 STUDIES / 4 CHAPTERS</span>
          </div>
        </div>
      </section>

      <section className={`section paper-section ${styles.atlas}`} id="atlas">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <div>
              <span className="eyebrow">03 / THE ATLAS</span>
              <h2 className={styles.sectionTitle}>{formatCount(specimenMeta.total)} 件，<br />按你的问题筛。</h2>
            </div>
            <p className={styles.sectionNote}>来源、类别、材质、动效、键盘行为。按「CRAFTED / REWRITTEN」区分，不把重写冒充原创。</p>
          </div>
          <div className={styles.atlasGrid}>
            {picks.map((specimen, index) => (
              <SpecimenCard specimen={specimen} index={index} key={specimen.id} />
            ))}
          </div>
          <div className={styles.atlasFoot}>
            <Link to="/atlas" className="btn">打开全量图鉴 <span aria-hidden="true">↗</span></Link>
            <span className="eyebrow">FILTER BY ORIGIN · CATEGORY · LIBRARY · MATERIAL</span>
          </div>
        </div>
      </section>

      <section className={`section ${styles.sources}`} id="sources">
        <div className="wrap">
          <div className={styles.sectionHead}>
            <div>
              <span className="eyebrow">04 / SOURCES</span>
              <h2 className={styles.sectionTitle}>我们读过了，<br />也重写过了。</h2>
            </div>
            <p className={styles.sectionNote}>七个开源库，七种关于「界面应该怎么动」的答案。来源、许可证和原件链接都保留。</p>
          </div>
          <div className={styles.libraryList}>
            {libraryRows.map((lib, index) => (
              <Link to={`/atlas?library=${lib.key}`} className={styles.libraryRow} key={lib.key}>
                <span className={styles.libraryNo}>{String(index + 1).padStart(2, '0')}</span>
                <span className={styles.libraryName}>{lib.label}</span>
                <span className={styles.libraryCount}>{lib.count} 件</span>
                <span className={styles.libraryLicense}>{lib.license}</span>
                <span className={styles.librarySample}>{lib.sample?.title || '—'}</span>
                <span className={styles.libraryArrow} aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
          <div className={styles.sourcesFoot}>
            <p>React Bits 的 Commons Clause 已在 THIRD_PARTY_NOTICES 中标注；其余来源为 MIT。每一件来源标本都保留库名、许可证与原文链接。</p>
            <Link to="/sources" className="link-arrow">查看来源与重写记录 <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      <section className={`dark-section ${styles.take}`} id="take">
        <div className="wrap">
          <div className={styles.takeHead}>
            <span className="eyebrow eyebrow--light">05 / TAKE IT</span>
            <span className="eyebrow eyebrow--light">MIT · OPEN SOURCE</span>
          </div>
          <h2 className={styles.takeTitle}>拿走它<span>。</span></h2>
          <p className={styles.takeEn}>MAKE IT YOURS.</p>
          <div className={styles.takeGrid}>
            <div className={styles.takeCopy}>
              <p>克隆仓库，跑起来，复制任意一件标本的代码或提示词。{formatCount(specimenMeta.crafted)} 件手作版本是 {FAMILY_COUNT} 个组件族的配置；{formatCount(specimenMeta.source)} 件来源组件保留原许可证。</p>
              <div className={styles.takeLinks}>
                <a className="btn btn--light" href="https://github.com/Miyan0Shiho/crafted-atlas" target="_blank" rel="noreferrer">GitHub ↗</a>
                <a className={styles.takeLink} href="https://github.com/Miyan0Shiho/crafted-atlas#readme" target="_blank" rel="noreferrer">读 README <span>→</span></a>
              </div>
            </div>
            <div className={styles.install}>
              <div className={styles.installBar}>
                <span>QUICK START</span>
                <button type="button" onClick={copyInstall}>{copied ? '已复制' : '复制命令'}</button>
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
