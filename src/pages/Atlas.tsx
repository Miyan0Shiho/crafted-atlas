import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { Footer } from '../components/Footer/Footer';
import { SpecimenCard } from '../components/SpecimenCard/SpecimenCard';
import { formatCount, libraries, specimenMeta, specimens } from '../lib/specimens';
import type { Specimen } from '../lib/types';
import styles from './Atlas.module.css';

const PAGE = 48;
const CATEGORY_ORDER = ['actions', 'inputs', 'navigation', 'overlays', 'feedback', 'data', 'cards', 'sections', 'ai', 'type', 'motion', 'surface', 'instruments'];

export function Atlas() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [visible, setVisible] = useState(PAGE);
  const deferredQuery = useDeferredValue(query);
  const searchRef = useRef<HTMLInputElement>(null);
  const origin = params.get('origin') || 'all';
  const category = params.get('category') || 'all';
  const library = params.get('library') || 'all';
  const focus = params.get('focus');

  useEffect(() => {
    if (focus === 'search') window.setTimeout(() => searchRef.current?.focus(), 120);
  }, [focus]);

  const categories = useMemo(() => {
    const map = new Map<string, { id: string; label: string; count: number }>();
    for (const record of specimens) {
      if (!map.has(record.category)) map.set(record.category, { id: record.category, label: record.categoryTitle, count: 0 });
      map.get(record.category)!.count += 1;
    }
    return [...map.values()].sort((a, b) => CATEGORY_ORDER.indexOf(a.id) - CATEGORY_ORDER.indexOf(b.id));
  }, []);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return specimens.filter((record) => {
      if (origin !== 'all' && record.origin !== origin) return false;
      if (category !== 'all' && record.category !== category) return false;
      if (library !== 'all' && record.library !== library) return false;
      if (q && !record.search.toLowerCase().includes(q) && !record.id.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [deferredQuery, origin, category, library]);

  useEffect(() => { setVisible(PAGE); }, [deferredQuery, origin, category, library]);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    next.delete('focus');
    setParams(next, { replace: true });
  };

  const onSearch = (value: string) => {
    setQuery(value);
    const next = new URLSearchParams(params);
    if (value.trim()) next.set('q', value);
    else next.delete('q');
    next.delete('focus');
    setParams(next, { replace: true });
  };

  const reset = () => { setQuery(''); setParams(new URLSearchParams(), { replace: true }); };
  const hasFilters = Boolean(query || origin !== 'all' || category !== 'all' || library !== 'all');

  return (
    <div className="site">
      <Header />
      <main>
        <section className={styles.intro}>
          <div className="wrap">
            <div className={styles.introTop}>
              <span className="eyebrow">THE ATLAS / {formatCount(specimenMeta.total)} SPECIMENS</span>
              <span className="eyebrow">ORIGIN · CATEGORY · LIBRARY · MATERIAL</span>
            </div>
            <div className={styles.introGrid}>
              <h1 className={styles.title}>全量图鉴<span>。</span></h1>
              <div className={styles.introCopy}>
                <p>除了好看，每一件都标注来源、行为、材质与许可证。筛选不是装饰，它决定你现在看到哪一类回答。</p>
                <div className={styles.introCounts}>
                  <span><b>{formatCount(specimenMeta.crafted)}</b> CRAFTED</span>
                  <span><b>{formatCount(specimenMeta.source)}</b> REWRITTEN</span>
                  <span><b>07</b> SOURCES</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className={styles.filterWrap}>
          <div className={"wrap " + styles.filterBar}>
            <div className={styles.searchRow}>
              <label className={styles.searchBox}>
                <span className={styles.searchIcon} aria-hidden="true">⌕</span>
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(event) => onSearch(event.target.value)}
                  placeholder="搜标题、行为、材质、来源…"
                  aria-label="搜索标本"
                />
                {query ? <button type="button" onClick={() => onSearch('')} aria-label="清空搜索">×</button> : <kbd>⌘K</kbd>}
              </label>
              <div className={styles.resultCount}>
                <b>{formatCount(filtered.length)}</b>
                <span>/ {formatCount(specimenMeta.total)}</span>
              </div>
            </div>

            <div className={styles.filterRow}>
              <div className={styles.originTabs} role="group" aria-label="来源筛选">
                {[['all', '全部'], ['crafted', 'CRAFTED'], ['source', 'REWRITTEN']].map(([key, label]) => (
                  <button key={key} type="button" aria-pressed={origin === key} className={origin === key ? styles.originActive : ''} onClick={() => update('origin', key)}>
                    {label}
                  </button>
                ))}
              </div>
              <div className={styles.categoryTabs} role="group" aria-label="类别筛选">
                <button type="button" aria-pressed={category === 'all'} className={category === 'all' ? styles.catActive : ''} onClick={() => update('category', 'all')}>全部类别</button>
                {categories.map((item) => (
                  <button key={item.id} type="button" aria-pressed={category === item.id} className={category === item.id ? styles.catActive : ''} onClick={() => update('category', item.id)}>
                    {item.label}<small>{item.count}</small>
                  </button>
                ))}
              </div>
              <label className={styles.librarySelect}>
                <span>来源</span>
                <select value={library} onChange={(event) => update('library', event.target.value)} aria-label="按来源库筛选">
                  <option value="all">全部 7 个库</option>
                  {Object.entries(libraries).map(([key, lib]) => (
                    <option key={key} value={key}>{lib.label} · {specimenMeta.libraries[key] || 0}</option>
                  ))}
                </select>
              </label>
              {hasFilters ? <button type="button" className={styles.reset} onClick={reset}>重置 ×</button> : null}
            </div>
          </div>
        </div>

        <section className={styles.gridSection}>
          <div className="wrap">
            <div className={styles.gridMeta}>
              <span className="eyebrow">{origin === 'all' ? 'ALL ORIGINS' : origin === 'crafted' ? 'CRAFTED ONLY' : 'REWRITTEN SOURCE'}</span>
              <span className="eyebrow">{filtered.length === 0 ? 'NO MATCH' : 'SCROLL · OPEN · COPY'}</span>
            </div>
            {filtered.length ? (
              <>
                <div className={styles.grid}>
                  {filtered.slice(0, visible).map((record: Specimen, index) => (
                    <SpecimenCard key={record.id} specimen={record} index={index} />
                  ))}
                </div>
                {visible < filtered.length ? (
                  <button type="button" className={styles.more} onClick={() => setVisible((value) => value + PAGE)}>
                    加载更多 <span>{formatCount(Math.min(PAGE, filtered.length - visible))}</span>
                  </button>
                ) : (
                  <div className={styles.end}><span>END OF ATLAS</span><span>{formatCount(filtered.length)} SPECIMENS SHOWN</span></div>
                )}
              </>
            ) : (
              <div className={styles.empty}>
                <b>没有匹配的标本。</b>
                <p>换一个词，或者把筛选退回「全部」。</p>
                <button type="button" className="btn" onClick={reset}>重置筛选</button>
              </div>
            )}
          </div>
        </section>

        <section className={styles.foot}>
          <div className="wrap">
            <div>
              <span className="eyebrow">EVERY SPECIMEN RUNS</span>
              <p>{formatCount(specimenMeta.total)} 个条目不是 {formatCount(specimenMeta.total)} 张截图。点开任意一件，看到的是浏览器里真实挂载的组件；CRAFTED 与 REWRITTEN 在来源页分别标注。</p>
            </div>
            <Link to="/sources" className="link-arrow">读来源与重写记录 <span>→</span></Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
