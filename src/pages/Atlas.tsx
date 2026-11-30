import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { Footer } from '../components/Footer/Footer';
import { SpecimenCard } from '../components/SpecimenCard/SpecimenCard';
import { useI18n } from '../lib/i18n';
import { formatCount, libraries, specimenMeta, specimens } from '../lib/specimens';
import { GROUPS, groupForCategory, type GroupId } from '../lib/groups';
import { categoryLabel } from '../lib/copy';
import type { Specimen } from '../lib/types';
import styles from './Atlas.module.css';

const PAGE = 36;
const CATEGORY_ORDER = ['actions', 'inputs', 'navigation', 'overlays', 'feedback', 'data', 'cards', 'sections', 'ai', 'type', 'motion', 'surface', 'instruments'];

export function Atlas() {
  const [params, setParams] = useSearchParams();
  const { lang } = useI18n();
  const [query, setQuery] = useState(params.get('q') || '');
  const [visible, setVisible] = useState(PAGE);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const deferredQuery = useDeferredValue(query);
  const searchRef = useRef<HTMLInputElement>(null);
  const origin = params.get('origin') || 'all';
  const category = params.get('category') || 'all';
  const library = params.get('library') || 'all';
  const group = (params.get('group') || 'all') as GroupId;
  const focus = params.get('focus');

  useEffect(() => {
    if (focus === 'search') window.setTimeout(() => searchRef.current?.focus(), 120);
  }, [focus]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const categories = useMemo(() => {
    const map = new Map<string, { id: string; label: string; count: number }>();
    for (const record of specimens) {
      if (!map.has(record.category)) map.set(record.category, { id: record.category, label: record.categoryTitle, count: 0 });
      map.get(record.category)!.count += 1;
    }
    return [...map.values()].sort((a, b) => CATEGORY_ORDER.indexOf(a.id) - CATEGORY_ORDER.indexOf(b.id));
  }, []);

  const groupCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const record of specimens) {
      const id = groupForCategory(record.category);
      counts[id] = (counts[id] || 0) + 1;
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return specimens.filter((record) => {
      if (origin !== 'all' && record.origin !== origin) return false;
      if (category !== 'all' && record.category !== category) return false;
      if (group !== 'all' && groupForCategory(record.category) !== group) return false;
      if (library !== 'all' && record.library !== library) return false;
      if (q && !record.search.toLowerCase().includes(q) && !record.id.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [deferredQuery, origin, category, group, library]);

  useEffect(() => { setVisible(PAGE); }, [deferredQuery, origin, category, group, library]);

  const update = (key: string, value: string, options: { clearCategory?: boolean; clearGroup?: boolean } = {}) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    if (options.clearCategory) next.delete('category');
    if (options.clearGroup) next.delete('group');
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

  const reset = () => {
    setQuery('');
    setParams(new URLSearchParams(), { replace: true });
  };
  const hasNonQueryFilters = origin !== 'all' || category !== 'all' || group !== 'all' || library !== 'all';
  const filterKey = [origin, category, group, library, deferredQuery].join('|');

  return (
    <div className="site">
      <Header />
      <main>
        <section className={styles.intro}>
          <div className="wrap">
            <div className={styles.introTop}>
              <span className="eyebrow">{lang === 'zh' ? '图鉴 / 可运行的作品' : 'Atlas / runnable works'}</span>
              <span className="eyebrow">{lang === 'zh' ? '悬停看动效 · 点开可操作' : 'Hover for motion · open to operate'}</span>
            </div>
            <div className={styles.introGrid}>
              <div>
                <h1 className={styles.title}>{lang === 'zh' ? '全部作品' : 'The atlas'}<span>.</span></h1>
                <p className={styles.lede}>
                  {lang === 'zh'
                    ? `${formatCount(specimenMeta.total)} 件可运行的界面标本。先用方向缩小范围，再悬停看它怎么动；点开就是真实组件。`
                    : `${formatCount(specimenMeta.total)} runnable interface specimens. Narrow by intent, hover to see the motion, then open the real component.`}
                </p>
              </div>
              <div className={styles.introStats}>
                <span><b>{formatCount(specimenMeta.crafted)}</b>{lang === 'zh' ? ' 手作' : ' crafted'}</span>
                <span><b>{formatCount(specimenMeta.source)}</b>{lang === 'zh' ? ' 来源重写' : ' rewritten'}</span>
                <span><b>07</b>{lang === 'zh' ? ' 个开源库' : ' libraries'}</span>
              </div>
            </div>
          </div>
        </section>

        <div className={styles.controls}>
          <div className={'wrap ' + styles.controlsInner}>
            <div className={styles.searchRow}>
              <label className={styles.searchBox}>
                <span className={styles.searchIcon} aria-hidden="true">
                  <svg width="17" height="17" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.6" stroke="currentColor" strokeWidth="1.2" /><path d="m10.6 10.6 3.2 3.2" stroke="currentColor" strokeWidth="1.2" /></svg>
                </span>
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(event) => onSearch(event.target.value)}
                  placeholder={lang === 'zh' ? '搜标题、用途、材质或来源…' : 'Search titles, uses, materials or sources…'}
                  aria-label={lang === 'zh' ? '搜索作品' : 'Search works'}
                />
                {query ? (
                  <button type="button" onClick={() => onSearch('')} aria-label={lang === 'zh' ? '清空搜索' : 'Clear search'}>×</button>
                ) : <kbd>⌘K</kbd>}
              </label>
              <div className={styles.resultCount}>
                <b>{formatCount(filtered.length)}</b>
                <span>/ {formatCount(specimenMeta.total)}</span>
              </div>
              {hasNonQueryFilters ? <button type="button" className={styles.reset} onClick={reset}>{lang === 'zh' ? '清除筛选' : 'Clear filters'} ×</button> : null}
              <button type="button" className={styles.filterToggle} aria-expanded={filtersOpen} onClick={() => setFiltersOpen((value) => !value)}>
                {lang === 'zh' ? '筛选' : 'Filters'}
                {hasNonQueryFilters ? <span>{[origin !== 'all', group !== 'all', category !== 'all', library !== 'all'].filter(Boolean).length}</span> : null}
                <i aria-hidden="true">{filtersOpen ? '−' : '+'}</i>
              </button>
            </div>

            <div className={filtersOpen ? styles.filterPanel + ' ' + styles.filterPanelOpen : styles.filterPanel}>
            <div className={styles.originRow}>
              <div className={styles.originTabs} role="group" aria-label={lang === 'zh' ? '按来源筛选' : 'Filter by origin'}>
                {[
                  ['all', lang === 'zh' ? '全部' : 'All'],
                  ['crafted', lang === 'zh' ? '手作' : 'Crafted'],
                  ['source', lang === 'zh' ? '来源重写' : 'Rewritten'],
                ].map(([key, label]) => (
                  <button key={key} type="button" aria-pressed={origin === key} onClick={() => update('origin', key)}>{label}</button>
                ))}
              </div>
              <div className={styles.groupTabs} role="group" aria-label={lang === 'zh' ? '按方向筛选' : 'Filter by intent'}>
                {GROUPS.map((item) => (
                  <button key={item.id} type="button" aria-pressed={group === item.id} onClick={() => update('group', item.id, { clearCategory: true })}>
                    {item.id === 'all' ? (lang === 'zh' ? '全部方向' : 'All intents') : item[lang === 'zh' ? 'zh' : 'en']}
                    {item.id !== 'all' ? <small>{formatCount(groupCounts[item.id] || 0)}</small> : null}
                  </button>
                ))}
              </div>
              <label className={styles.librarySelect}>
                <span>{lang === 'zh' ? '来源' : 'Library'}</span>
                <select value={library} onChange={(event) => update('library', event.target.value)} aria-label={lang === 'zh' ? '按来源库筛选' : 'Filter by library'}>
                  <option value="all">{lang === 'zh' ? '全部 7 个库' : 'All 7 libraries'}</option>
                  {Object.entries(libraries).map(([key, lib]) => (
                    <option key={key} value={key}>{lib.label} · {specimenMeta.libraries[key] || 0}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className={styles.categoryRow} role="group" aria-label={lang === 'zh' ? '按类别筛选' : 'Filter by category'}>
              <button type="button" aria-pressed={category === 'all'} className={category === 'all' ? styles.catActive : ''} onClick={() => update('category', 'all')}>
                {lang === 'zh' ? '全部类别' : 'All categories'}
              </button>
              {categories.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={category === item.id}
                  className={category === item.id ? styles.catActive : ''}
                  onClick={() => update('category', item.id, { clearGroup: true })}
                >
                  {categoryLabel(item.id, lang) === item.id ? item.label : categoryLabel(item.id, lang)}
                  <small>{item.count}</small>
                </button>
              ))}
            </div>
            </div>
          </div>
        </div>

        <section className={styles.gridSection}>
          <div className="wrap">
            <div className={styles.gridMeta}>
              <span className="eyebrow">
                {group !== 'all'
                  ? `${GROUPS.find((item) => item.id === group)?.[lang === 'zh' ? 'zh' : 'en']} · ${formatCount(filtered.length)}`
                  : (lang === 'zh' ? `全部 · ${formatCount(filtered.length)}` : `All · ${formatCount(filtered.length)}`)}
              </span>
              <span className="eyebrow">{lang === 'zh' ? '打开后操作真实组件' : 'Real components inside'}</span>
            </div>
            {filtered.length ? (
              <>
                <div className={styles.grid} key={filterKey}>
                  {filtered.slice(0, visible).map((record: Specimen, index) => (
                    <div className={styles.cell} key={record.id} style={{ animationDelay: Math.min(index, 10) * 28 + 'ms' }}>
                      <SpecimenCard specimen={record} index={index} auto={index < 3} />
                    </div>
                  ))}
                </div>
                {visible < filtered.length ? (
                  <button type="button" className={styles.more} onClick={() => setVisible((value) => value + PAGE)}>
                    {lang === 'zh' ? '继续看' : 'Load more'} <span>{formatCount(Math.min(PAGE, filtered.length - visible))}</span>
                  </button>
                ) : (
                  <div className={styles.end}><span>{lang === 'zh' ? '已经到底' : 'End of atlas'}</span><span>{lang === 'zh' ? `共 ${formatCount(filtered.length)} 件` : `${formatCount(filtered.length)} works`}</span></div>
                )}
              </>
            ) : (
              <div className={styles.empty}>
                <b>{lang === 'zh' ? '没有找到匹配的作品。' : 'No works match.'}</b>
                <p>{lang === 'zh' ? '换一个词，或者把筛选退回全部。' : 'Try another word, or reset the filters.'}</p>
                <button type="button" className="btn" onClick={reset}>{lang === 'zh' ? '重置筛选' : 'Reset filters'}</button>
              </div>
            )}
          </div>
        </section>

        <section className={styles.foot}>
          <div className="wrap">
            <div>
              <span className="eyebrow">{lang === 'zh' ? '关于这些条目' : 'About these entries'}</span>
              <p>{lang === 'zh'
                ? '每件作品都保留来源、许可和可运行状态。手作与来源重写分开标注，不把重写冒充原创。'
                : 'Every work keeps its source, license and runnable state. Crafted editions and rewritten sources are labeled separately.'}</p>
            </div>
            <Link to="/sources" className="link-arrow">{lang === 'zh' ? '来源与许可证' : 'Sources and licenses'} <span aria-hidden="true">→</span></Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}