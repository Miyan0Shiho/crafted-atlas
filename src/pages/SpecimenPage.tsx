import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { Footer } from '../components/Footer/Footer';
import { SpecimenCard } from '../components/SpecimenCard/SpecimenCard';
import { Stage } from '../crafted/Stage';
import { loadFamilyComponent } from '../crafted/registry';
import { useReducedMotion } from '../crafted/hooks';
import familyMeta from '../data/family-meta.json';
import { routeStudies } from '../data/route';
import { useI18n } from '../lib/i18n';
import { behaviorLabel, workCopy, workDetails } from '../lib/copy';
import { formatCount, getSpecimen, libraries, neighbours, specimenMeta, specimens } from '../lib/specimens';
import styles from './SpecimenPage.module.css';

const cx = (...values: Array<string | false | undefined>) => values.filter(Boolean).join(' ');

export function SpecimenPage() {
  const { id } = useParams();
  const { lang } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();
  const specimen = getSpecimen(id);
  const reduced = useReducedMotion();
  const [variant, setVariant] = useState(specimen?.variety || '');
  const [tone, setTone] = useState(specimen?.material || '');
  const [replay, setReplay] = useState(0);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [copied, setCopied] = useState(false);

  const isCrafted = specimen?.origin === 'crafted';
  const meta = (familyMeta as any[]).find((item) => item.id === specimen?.family);
  const lib = specimen?.library ? libraries[specimen.library] : null;
  const related = specimen ? specimens.filter((record) => record.category === specimen.category && record.id !== specimen.id).slice(0, 4) : [];
  const nav = specimen ? neighbours(specimen.id) : { prev: undefined, next: undefined };
  const copy = specimen ? workCopy(specimen, lang) : null;
  const study = routeStudies.find((item) => item.id === specimen?.id);
  const sourcePath = 'https://github.com/Miyan0Shiho/crafted-atlas/blob/main/src/crafted/families/' + (specimen?.family || '') + '/index.tsx';
  const details = specimen ? workDetails(specimen, lang) : null;
  const useText = copy ? (lang === 'zh' ? copy.use.replace(/^适合/, '') : copy.use.replace(/^For /, '')) : '';

  const LazyFamily = useMemo(
    () => (isCrafted && specimen ? lazy(async () => ({ default: await loadFamilyComponent(specimen.family) })) : null),
    [isCrafted, specimen],
  );

  if (!specimen || !copy) {
    return (
      <div className="site">
        <Header />
        <main className="wrap" style={{ minHeight: '62vh', paddingBlock: 120 }}>
          <p className="eyebrow">{lang === 'zh' ? '404 / 没有这件作品' : '404 / specimen not found'}</p>
          <h1 className="display" style={{ fontSize: 'clamp(40px, 6vw, 72px)', marginTop: 20 }}>
            {lang === 'zh' ? '这件作品不存在。' : 'This specimen does not exist.'}
          </h1>
          <Link to="/atlas" className="btn" style={{ marginTop: 28 }}>{lang === 'zh' ? '回到图鉴' : 'Back to the atlas'}</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const behaviors = meta?.behaviors || [];
  const materials = meta?.materials || [];
  const currentBehavior = behaviors.find((item: any) => item.key === variant);
  const currentMaterial = materials.find((item: any) => item.key === tone);
  const origin = isCrafted ? (lang === 'zh' ? '手作版本' : 'Crafted edition') : (lang === 'zh' ? '来源重写' : 'Rewritten source');
  const libraryName = isCrafted ? 'CRAFTED ATLAS' : (lib?.label || specimen.libraryLabel);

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
  const goBack = () => {
    if (location.state && (location.state as { from?: string }).from) navigate(-1);
    else navigate('/atlas');
  };
  const instruction = study?.instruction || (isCrafted
    ? (lang === 'zh' ? '切换行为与材质，或直接在画面里操作。' : 'Switch behaviour and material, or use the scene directly.')
    : (lang === 'zh' ? '在预览里直接操作；需要对照时打开原件。' : 'Use the preview directly, or open the original to compare.'));

  return (
    <div className="site">
      <Header />
      <main>
        <section className={styles.head}>
          <div className="wrap">
            <div className={styles.crumbs}>
              <button type="button" onClick={goBack} className={styles.back}>← {lang === 'zh' ? '返回' : 'Back'}</button>
              <Link to="/atlas">{lang === 'zh' ? '图鉴' : 'Atlas'}</Link>
              <span>/</span>
              <Link to={'/atlas?category=' + specimen.category}>{copy.category}</Link>
              <span className={styles.crumbNo}>№{String(specimen.no).padStart(4, '0')}</span>
            </div>
            <div className={styles.headGrid}>
              <div className={styles.headMain}>
                <div className={styles.kicker}>
                  <span className={cx(styles.originTag, isCrafted ? styles.crafted : styles.source)}>{origin}</span>
                  <span>{copy.category}</span>
                  <span>·</span>
                  <span>{libraryName}</span>
                  <span>·</span>
                  <span>{isCrafted ? (lang === 'zh' ? 'MIT · 本站原创' : 'MIT · this site') : specimen.license}</span>
                </div>
                <h1 className={styles.title}>{copy.title}</h1>
                <p className={styles.desc}>{copy.description}</p>
                <p className={styles.use}><b>{lang === 'zh' ? '适合' : 'Typically used in'}</b>{lang === 'en' ? ' ' : ''}{useText}</p>
              </div>
              <aside className={styles.headAside}>
                <div className={styles.headActions}>
                  <a className="btn" href={specimen.preview} target="_blank" rel="noreferrer">{lang === 'zh' ? '单独打开预览' : 'Open preview'} <span aria-hidden="true">↗</span></a>
                  <button type="button" className={styles.copyBtn} onClick={copyPrompt}>{copied ? (lang === 'zh' ? '已复制' : 'Copied') : (lang === 'zh' ? '复制提示词' : 'Copy prompt')}</button>
                </div>
                <dl className={styles.quickMeta}>
                  <div><dt>{lang === 'zh' ? '编号' : 'No.'}</dt><dd>№{String(specimen.no).padStart(4, '0')}</dd></div>
                  <div><dt>{lang === 'zh' ? '行为' : 'Behaviour'}</dt><dd>{behaviorLabel(variant, currentBehavior?.label || specimen.varietyLabel, lang)}</dd></div>
                  <div><dt>{lang === 'zh' ? '材质' : 'Material'}</dt><dd>{lang === 'zh' ? (currentMaterial?.label || specimen.materialLabel) : (currentMaterial?.en || specimen.materialLabel)}</dd></div>
                  <div><dt>{lang === 'zh' ? '来源' : 'Source'}</dt><dd>{libraryName}</dd></div>
                </dl>
              </aside>
            </div>
          </div>
        </section>

        <section className={styles.stageSection}>
          <div className="wrap">
            <div className={styles.stageBar}>
              <div className={styles.stageStatus}>
                <i />
                <span>{lang === 'zh' ? '实时预览' : 'Live preview'}</span>
                <span className={styles.stageDim}>{isCrafted ? (lang === 'zh' ? '本站手作' : 'crafted inline') : (lang === 'zh' ? '隔离运行' : 'isolated iframe')}</span>
              </div>
              <div className={styles.stageActions}>
                {isCrafted ? (
                  <>
                    <div className={styles.segGroup}>
                      <span className={styles.segLabel}>{lang === 'zh' ? '行为' : 'Behaviour'}</span>
                      <div className={styles.segmented} role="group" aria-label={lang === 'zh' ? '切换行为' : 'Switch behaviour'}>
                        {behaviors.map((item: any) => (
                          <button key={item.key} type="button" aria-pressed={variant === item.key} className={variant === item.key ? styles.segActive : ''} onClick={() => { setVariant(item.key); replayDemo(); }}>
                            {behaviorLabel(item.key, item.label, lang)}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className={styles.segGroup}>
                      <span className={styles.segLabel}>{lang === 'zh' ? '材质' : 'Material'}</span>
                      <div className={styles.segmented} role="group" aria-label={lang === 'zh' ? '切换材质' : 'Switch material'}>
                        {materials.map((item: any) => (
                          <button key={item.key} type="button" aria-pressed={tone === item.key} className={tone === item.key ? styles.segActive : ''} onClick={() => { setTone(item.key); replayDemo(); }}>
                            {lang === 'zh' ? item.label : item.en}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className={styles.segGroup}>
                    <span className={styles.segLabel}>{lang === 'zh' ? '预览' : 'Preview'}</span>
                    <div className={styles.segmented} role="group" aria-label={lang === 'zh' ? '预览明暗' : 'Preview theme'}>
                      <button type="button" aria-pressed={theme === 'light'} className={theme === 'light' ? styles.segActive : ''} onClick={() => setTheme('light')}>{lang === 'zh' ? '浅色' : 'Light'}</button>
                      <button type="button" aria-pressed={theme === 'dark'} className={theme === 'dark' ? styles.segActive : ''} onClick={() => setTheme('dark')}>{lang === 'zh' ? '深色' : 'Dark'}</button>
                    </div>
                  </div>
                )}
                <button type="button" className={styles.replayBtn} onClick={replayDemo}>{lang === 'zh' ? '重播 ↻' : 'Replay ↻'}</button>
                <a className={styles.rawLink} href={specimen.preview} target="_blank" rel="noreferrer">{lang === 'zh' ? '原始页面' : 'Raw'} ↗</a>
              </div>
            </div>

            <div className={styles.stageFrame} style={{ viewTransitionName: 'specimen-' + specimen.id }}>
              {isCrafted && LazyFamily ? (
                <Suspense fallback={<div className={styles.loading}>{lang === 'zh' ? '正在装载组件…' : 'Loading component…'}</div>}>
                  <Stage
                    key={variant + tone + replay}
                    tone={tone}
                    label={'CRAFTED / ' + (lang === 'zh' ? (meta?.title || specimen.familyTitle) : (meta?.en || specimen.familyEn || specimen.familyTitle))}
                    sublabel={behaviorLabel(variant, currentBehavior?.label || variant, lang) + ' · ' + (lang === 'zh' ? (currentMaterial?.label || tone) : (currentMaterial?.en || tone))}
                  >
                    <LazyFamily variant={variant} tone={tone} reduced={reduced} seed={specimen.no} />
                  </Stage>
                </Suspense>
              ) : (
                <iframe
                  key={theme + replay}
                  className={styles.iframe}
                  src={specimen.preview + '&theme=' + theme + '&replay=' + replay}
                  title={copy.title + (lang === 'zh' ? ' 实时预览' : ' live preview')}
                  loading="eager"
                />
              )}
            </div>

            <div className={styles.stageFoot}>
              <span>{instruction}</span>
              <span>{isCrafted ? (lang === 'zh' ? '手作版本' : 'Crafted edition') : (lang === 'zh' ? '来源重写' : 'Rewritten source')} / {formatCount(specimenMeta.total)} {lang === 'zh' ? '件' : 'total'}</span>
            </div>
          </div>
        </section>

        <section className={styles.info}>
          <div className="wrap">
            <div className={styles.infoGrid}>
              <article className={styles.noteCol}>
                <span className="eyebrow">{lang === 'zh' ? '这件作品' : 'The work'}</span>
                <h2>{lang === 'zh' ? '这一版的差别。' : 'What this edition changes.'}</h2>
                <p className={styles.bigNote}>{details?.materialNote}</p>
                <p className={styles.bodyText}>{details?.implementation}</p>
                <details className={styles.promptBox}>
                  <summary>{lang === 'zh' ? '查看提示词，交给 AI 复现' : 'Read the prompt for AI recreation'}</summary>
                  <div className={styles.promptBody}>
                    <p>{specimen.prompt}</p>
                    <button type="button" onClick={copyPrompt}>{copied ? (lang === 'zh' ? '已复制' : 'Copied') : (lang === 'zh' ? '复制提示词' : 'Copy prompt')}</button>
                  </div>
                </details>
              </article>

              <aside className={styles.dataCol}>
                <div className={styles.dataBlock}>
                  <span className="eyebrow">{lang === 'zh' ? '作品数据' : 'Specimen data'}</span>
                  <dl>
                    <div><dt>{lang === 'zh' ? '编号' : 'No.'}</dt><dd>№{String(specimen.no).padStart(4, '0')}</dd></div>
                    <div><dt>{lang === 'zh' ? '类别' : 'Category'}</dt><dd>{copy.category}</dd></div>
                    <div><dt>{lang === 'zh' ? '行为' : 'Behaviour'}</dt><dd>{behaviorLabel(variant, currentBehavior?.label || specimen.varietyLabel, lang)}</dd></div>
                    <div><dt>{lang === 'zh' ? '材质' : 'Material'}</dt><dd>{lang === 'zh' ? (currentMaterial?.label || specimen.materialLabel) : (currentMaterial?.en || specimen.materialLabel)}</dd></div>
                    <div><dt>{lang === 'zh' ? '来源' : 'Source'}</dt><dd>{libraryName}</dd></div>
                    <div><dt>{lang === 'zh' ? '许可' : 'License'}</dt><dd>{specimen.license}</dd></div>
                  </dl>
                </div>
                <div className={styles.linkBlock}>
                  <span className="eyebrow">{lang === 'zh' ? '源码与原件' : 'Code and original'}</span>
                  {isCrafted ? (
                    <a href={sourcePath} target="_blank" rel="noreferrer">{lang === 'zh' ? '在 GitHub 读组件源码' : 'Read the source on GitHub'} ↗</a>
                  ) : (
                    <>
                      <a href={specimen.sourceUrl} target="_blank" rel="noreferrer">{lang === 'zh' ? '打开原件' : 'Open the original'} ↗</a>
                      <a href={sourcePath} target="_blank" rel="noreferrer">{lang === 'zh' ? '读重写记录' : 'Read the rewrite notes'} ↗</a>
                    </>
                  )}
                  <a href={specimen.preview} target="_blank" rel="noreferrer">{lang === 'zh' ? '在新标签打开预览' : 'Open preview in a new tab'} ↗</a>
                </div>
                <div className={styles.copyBlock}>
                  <button type="button" onClick={copyPrompt}>{copied ? (lang === 'zh' ? '已复制提示词' : 'Prompt copied') : (lang === 'zh' ? '复制提示词' : 'Copy prompt')}</button>
                  <span className={styles.copyHint}>{lang === 'zh' ? '代码与安装方式见仓库 README。' : 'Code and setup live in the repository README.'}</span>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section className={styles.related}>
          <div className="wrap">
            <div className={styles.relatedHead}>
              <div>
                <span className="eyebrow">{lang === 'zh' ? '同一类别的其他作品' : 'More in this category'}</span>
                <h2>{lang === 'zh' ? '接着看这几件。' : 'Keep looking.'}</h2>
              </div>
              <Link to={'/atlas?category=' + specimen.category} className="link-arrow">{lang === 'zh' ? '筛出全部' : 'See all'} <span aria-hidden="true">→</span></Link>
            </div>
            <div className={styles.relatedGrid}>
              {related.map((record, index) => <SpecimenCard key={record.id} specimen={record} index={index} />)}
            </div>
          </div>
        </section>

        <nav className={styles.pager} aria-label={lang === 'zh' ? '上一件与下一件' : 'Previous and next'}>
          {nav.prev ? (
            <Link to={'/s/' + nav.prev.id} state={{ from: location.pathname }} className={styles.pagerItem}>
              <span>← {lang === 'zh' ? '上一件' : 'Previous'} / {String(nav.prev.no).padStart(4, '0')}</span>
              <b>{workCopy(nav.prev, lang).title}</b>
            </Link>
          ) : <span />}
          {nav.next ? (
            <Link to={'/s/' + nav.next.id} state={{ from: location.pathname }} className={cx(styles.pagerItem, styles.pagerNext)}>
              <span>{lang === 'zh' ? '下一件' : 'Next'} / {String(nav.next.no).padStart(4, '0')} →</span>
              <b>{workCopy(nav.next, lang).title}</b>
            </Link>
          ) : <span />}
        </nav>
      </main>
      <Footer />
    </div>
  );
}