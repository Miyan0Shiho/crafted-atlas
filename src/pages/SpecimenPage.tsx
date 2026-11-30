import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { Footer } from '../components/Footer/Footer';
import { SpecimenCard } from '../components/SpecimenCard/SpecimenCard';
import { Stage } from '../crafted/Stage';
import { loadFamilyComponent } from '../crafted/registry';
import { useReducedMotion } from '../crafted/hooks';
import familyMeta from '../data/family-meta.json';
import { formatCount, getSpecimen, libraries, neighbours, specimenMeta, specimens } from '../lib/specimens';
import styles from './SpecimenPage.module.css';

const cx = (...values: Array<string | false | undefined>) => values.filter(Boolean).join(' ');

export function SpecimenPage() {
  const { id } = useParams();
  const specimen = getSpecimen(id);
  const reduced = useReducedMotion();
  const [variant, setVariant] = useState(specimen?.variety || '');
  const [tone, setTone] = useState(specimen?.material || '');
  const [replay, setReplay] = useState(0);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [copied, setCopied] = useState(false);

  if (!specimen) {
    return (
      <div className="site">
        <Header />
        <main className="wrap" style={{ minHeight: '62vh', paddingBlock: 120 }}>
          <p className="eyebrow">404 / SPECIMEN NOT FOUND</p>
          <h1 className="display" style={{ fontSize: 'clamp(48px, 8vw, 120px)', marginTop: 20 }}>这件标本不存在。</h1>
          <Link to="/atlas" className="btn" style={{ marginTop: 30 }}>回到图鉴</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const isCrafted = specimen.origin === 'crafted';
  const displayTitle = isCrafted ? specimen.title : specimen.en;
  const meta = (familyMeta as any[]).find((item) => item.id === specimen.family);
  const lib = specimen.library ? libraries[specimen.library] : null;
  const related = specimens.filter((record) => record.category === specimen.category && record.id !== specimen.id).slice(0, 4);
  const nav = neighbours(specimen.id);

  const LazyFamily = useMemo(
    () => (isCrafted ? lazy(async () => ({ default: await loadFamilyComponent(specimen.family) })) : null),
    [isCrafted, specimen.family],
  );

  const behaviors = meta?.behaviors || [];
  const materials = meta?.materials || [];
  const currentBehavior = behaviors.find((item: any) => item.key === variant);
  const currentMaterial = materials.find((item: any) => item.key === tone);
  const sourcePath = 'https://github.com/Miyan0Shiho/crafted-atlas/blob/main/src/crafted/families/' + specimen.family + '/index.tsx';

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(specimen.prompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const replayDemo = () => setReplay((value) => value + 1);

  return (
    <div className="site">
      <Header />
      <main>
        <section className={styles.head}>
          <div className="wrap">
            <div className={styles.crumbs}>
              <Link to="/atlas">ATLAS</Link>
              <span>/</span>
              <span>{specimen.categoryTitle}</span>
              <span>/</span>
              <span>{specimen.originLabel}</span>
              <span className={styles.crumbNo}>№{String(specimen.no).padStart(4, '0')}</span>
            </div>
            <div className={styles.titleGrid}>
              <div>
                <div className={styles.kicker}>
                  <span className={cx(styles.originTag, isCrafted ? styles.crafted : styles.source)}>{specimen.originLabel}</span>
                  <span>{specimen.categoryTitle}</span>
                  <span>·</span>
                  <span>{specimen.license}</span>
                </div>
                <h1 className={styles.title}>{displayTitle}</h1>
                <p className={styles.en}>{isCrafted ? specimen.en : specimen.categoryTitle + ' / ' + specimen.libraryLabel}</p>
              </div>
              <div className={styles.headMeta}>
                <p>{specimen.note}</p>
                <div className={styles.metaRows}>
                  <span><b>FAMILY</b>{specimen.familyTitle}</span>
                  <span><b>BEHAVIOUR</b>{currentBehavior?.label || specimen.varietyLabel}</span>
                  <span><b>MATERIAL</b>{currentMaterial?.label || specimen.materialLabel}</span>
                  <span><b>ORIGIN</b>{isCrafted ? Math.round(specimenMeta.crafted / 10) + '-family crafted system' : specimen.libraryLabel}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.stageSection}>
          <div className="wrap">
            <div className={styles.stageBar}>
              <div className={styles.stageStatus}>
                <i />
                <span>LIVE SPECIMEN</span>
                <span className={styles.stageDim}>{isCrafted ? 'CRAFTED / INLINE' : 'SOURCE / ISOLATED IFRAME'}</span>
              </div>
              <div className={styles.stageActions}>
                {isCrafted ? (
                  <>
                    <div className={styles.segmented} role="group" aria-label="行为切换">
                      {behaviors.map((item: any) => (
                        <button key={item.key} type="button" aria-pressed={variant === item.key} className={variant === item.key ? styles.segActive : ''} onClick={() => { setVariant(item.key); replayDemo(); }}>
                          {item.label}
                        </button>
                      ))}
                    </div>
                    <div className={styles.segmented} role="group" aria-label="材质切换">
                      {materials.map((item: any) => (
                        <button key={item.key} type="button" aria-pressed={tone === item.key} className={tone === item.key ? styles.segActive : ''} onClick={() => { setTone(item.key); replayDemo(); }}>
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className={styles.segmented} role="group" aria-label="预览明暗">
                    <button type="button" aria-pressed={theme === 'light'} className={theme === 'light' ? styles.segActive : ''} onClick={() => setTheme('light')}>LIGHT</button>
                    <button type="button" aria-pressed={theme === 'dark'} className={theme === 'dark' ? styles.segActive : ''} onClick={() => setTheme('dark')}>DARK</button>
                  </div>
                )}
                <button type="button" className={styles.replayBtn} onClick={replayDemo}>REPLAY ↻</button>
                <a className={styles.rawLink} href={specimen.preview} target="_blank" rel="noreferrer">RAW ↗</a>
              </div>
            </div>

            <div className={styles.stageFrame}>
              {isCrafted && LazyFamily ? (
                <Suspense fallback={<div className={styles.loading}>装载组件…</div>}>
                  <Stage
                    key={variant + tone + replay}
                    tone={tone}
                    label={'CRAFTED / ' + (meta?.title || specimen.familyTitle)}
                    sublabel={(currentBehavior?.label || variant) + ' · ' + (currentMaterial?.label || tone)}
                  >
                    <LazyFamily variant={variant} tone={tone} reduced={reduced} seed={specimen.no} />
                  </Stage>
                </Suspense>
              ) : (
                <iframe
                  key={theme + replay}
                  className={styles.iframe}
                  src={specimen.preview + '&theme=' + theme + '&replay=' + replay}
                  title={specimen.title + ' 实时预览'}
                  loading="eager"
                />
              )}
            </div>

            <div className={styles.stageFoot}>
              <span>{isCrafted ? '切换行为与材质，组件会重新挂载；状态不会互相污染。' : '来源组件在隔离 iframe 中运行，样式不会污染本站。'}</span>
              <span>{isCrafted ? 'CRAFTED EDITION' : 'REWRITTEN SOURCE'} / {formatCount(specimenMeta.total)} TOTAL</span>
            </div>
          </div>
        </section>

        <section className={styles.body}>
          <div className="wrap">
            <div className={styles.bodyGrid}>
              <div className={styles.noteCol}>
                <span className="eyebrow">FIELD NOTE</span>
                <h2>它解决什么。</h2>
                <p className={styles.bigNote}>{specimen.note}</p>
                <p className={styles.bodyText}>
                  {isCrafted
                    ? '这是 ' + Math.round(specimenMeta.crafted / 10) + ' 个组件族里的一件手作版本。五组行为与两种材质由同一套 token 驱动；切换只改变参数与渲染路径，不复制整份代码。'
                    : '这件来源组件保留了原始交互与命名，我们把它重排到本站的 token 与字体环境里，并补上键盘、减少动态与窄屏检查。许可证与原件链接保留在右侧。'}
                </p>
                <div className={styles.promptBox}>
                  <div className={styles.promptHead}>
                    <span>PROMPT / 可直接交给 AI</span>
                    <button type="button" onClick={copyPrompt}>{copied ? '已复制' : '复制提示词'}</button>
                  </div>
                  <p>{specimen.prompt}</p>
                </div>
              </div>

              <aside className={styles.dataCol}>
                <div className={styles.dataBlock}>
                  <span className="eyebrow">SPECIMEN DATA</span>
                  <dl>
                    <div><dt>编号</dt><dd>№{String(specimen.no).padStart(4, '0')}</dd></div>
                    <div><dt>来源</dt><dd>{isCrafted ? 'CRAFTED ATLAS' : specimen.libraryLabel}</dd></div>
                    <div><dt>类别</dt><dd>{specimen.categoryTitle}</dd></div>
                    <div><dt>行为</dt><dd>{currentBehavior?.label || specimen.varietyLabel}</dd></div>
                    <div><dt>材质</dt><dd>{currentMaterial?.label || specimen.materialLabel}</dd></div>
                    <div><dt>许可</dt><dd>{specimen.license}</dd></div>
                  </dl>
                </div>
                <div className={styles.linkBlock}>
                  <span className="eyebrow">SOURCE</span>
                  {isCrafted ? (
                    <a href={sourcePath} target="_blank" rel="noreferrer">在 GitHub 读组件源码 ↗</a>
                  ) : (
                    <>
                      <a href={specimen.sourceUrl} target="_blank" rel="noreferrer">打开 {specimen.libraryLabel} 原件 ↗</a>
                      <a href={sourcePath} target="_blank" rel="noreferrer">读重写记录 ↗</a>
                    </>
                  )}
                  <a href={specimen.preview} target="_blank" rel="noreferrer">单独打开预览 ↗</a>
                </div>
                <div className={styles.copyBlock}>
                  <span className="eyebrow">COPY</span>
                  <button type="button" onClick={copyPrompt}>{copied ? '已复制提示词' : '复制提示词'}</button>
                  <span className={styles.copyHint}>代码与安装方式见仓库 README。</span>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section className={styles.related}>
          <div className="wrap">
            <div className={styles.relatedHead}>
              <div>
                <span className="eyebrow">MORE IN {specimen.categoryTitle.toUpperCase()}</span>
                <h2>同类标本。</h2>
              </div>
              <Link to={'/atlas?category=' + specimen.category} className="link-arrow">筛出全部 <span>→</span></Link>
            </div>
            <div className={styles.relatedGrid}>
              {related.map((record, index) => <SpecimenCard key={record.id} specimen={record} index={index} />)}
            </div>
          </div>
        </section>

        <nav className={styles.pager} aria-label="上一件与下一件">
          {nav.prev ? (
            <Link to={'/s/' + nav.prev.id} className={styles.pagerItem}>
              <span>← PREV / {String(nav.prev.no).padStart(4, '0')}</span>
              <b>{nav.prev.title}</b>
            </Link>
          ) : <span />}
          {nav.next ? (
            <Link to={'/s/' + nav.next.id} className={cx(styles.pagerItem, styles.pagerNext)}>
              <span>NEXT / {String(nav.next.no).padStart(4, '0')} →</span>
              <b>{nav.next.title}</b>
            </Link>
          ) : <span />}
        </nav>
      </main>
      <Footer />
    </div>
  );
}
