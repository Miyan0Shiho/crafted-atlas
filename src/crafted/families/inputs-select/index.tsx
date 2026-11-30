import { useMemo, useRef, useState } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const VENUES = [
  { id: 'east', name: '东展厅', meta: '一层 · 12 件', note: '临窗，上午光线最好' },
  { id: 'west', name: '西展厅', meta: '一层 · 8 件', note: '恒温恒湿，适合纸本' },
  { id: 'basement', name: '地下展厅', meta: '负一层 · 5 件', note: '无自然光，可控照度' },
  { id: 'touring', name: '巡展中', meta: '外借 · 3 件', note: '需提前两周预约回馆' },
];
const THEMES = ['纸与墨', '山与海', '旧城', '夜航', '拓印'];
type TreeNode = { id: string; label: string; meta?: string; children?: TreeNode[] };
const TREE: TreeNode[] = [
  { id: 'modern', label: '近现代', children: [
    { id: 'paper', label: '纸本', children: [
      { id: 'a104', label: '山谷来信', meta: 'A-104' },
      { id: 'a121', label: '潮汐练习', meta: 'A-121' },
    ] },
    { id: 'silk', label: '绢本', children: [
      { id: 'a108', label: '九月的河', meta: 'A-108' },
    ] },
  ] },
  { id: 'ancient', label: '古代', children: [
    { id: 'rubbing', label: '拓片', children: [
      { id: 'a112', label: '城墙北段', meta: 'A-112' },
    ] },
  ] },
];

function TreeBranch({ node, depth, expanded, onToggle, selected, onSelect }: {
  node: TreeNode;
  depth: number;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  selected: string;
  onSelect: (node: TreeNode) => void;
}) {
  const isLeaf = !node.children || node.children.length === 0;
  const open = expanded.has(node.id);
  return (
    <li>
      {isLeaf ? (
        <button
          type="button"
          className={styles.leaf}
          data-on={selected === node.id ? 'true' : undefined}
          style={{ paddingLeft: 10 + depth * 16 }}
          onClick={() => onSelect(node)}
        >
          <span className={styles.leafDot} aria-hidden="true" />
          <span>{node.label}</span>
          <span className={styles.treeMeta}>{node.meta}</span>
        </button>
      ) : (
        <button
          type="button"
          className={styles.branch}
          style={{ paddingLeft: 10 + depth * 16 }}
          aria-expanded={open}
          onClick={() => onToggle(node.id)}
        >
          <span className={styles.caret} data-open={open ? 'true' : undefined} aria-hidden="true">›</span>
          <span>{node.label}</span>
          <span className={styles.treeMeta}>{node.children?.length} 类</span>
        </button>
      )}
      {!isLeaf && open ? (
        <ul className={styles.treeChildren}>
          {node.children?.map((child) => (
            <TreeBranch
              key={child.id}
              node={child}
              depth={depth + 1}
              expanded={expanded}
              onToggle={onToggle}
              selected={selected}
              onSelect={onSelect}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export default function Select({ variant, tone, reduced, seed }: CraftedProps) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState('east');
  const [active, setActive] = useState(0);
  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState(THEMES[0]);
  const [treeOpen, setTreeOpen] = useState<Set<string>>(new Set(['modern', 'paper']));
  const [leaf, setLeaf] = useState('a104');
  const [quick, setQuick] = useState('east');
  const menuRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const current = VENUES.find((venue) => venue.id === selected) || VENUES[0];
  const quickCurrent = VENUES.find((venue) => venue.id === quick) || VENUES[0];
  const filtered = useMemo(() => {
    const q = query.trim();
    return q ? VENUES.filter((venue) => (venue.name + venue.meta + venue.note).includes(q)) : VENUES;
  }, [query]);
  const leafName = useMemo(() => {
    const walk = (nodes: TreeNode[]): string => {
      for (const node of nodes) {
        if (node.id === leaf) return node.meta ? node.label + ' · ' + node.meta : node.label;
        if (node.children) {
          const found = walk(node.children);
          if (found) return found;
        }
      }
      return '';
    };
    return walk(TREE);
  }, [leaf]);

  const focusOption = (index: number) => {
    setActive(index);
    window.setTimeout(() => {
      const buttons = menuRef.current?.querySelectorAll('button');
      buttons?.[index]?.focus();
    }, 0);
  };

  const title = variant === 'listbox' ? '为《山海之间》选择展厅' : variant === 'combobox' ? '搜索并选定展厅' : variant === 'chips' ? '给展览定一个主题' : variant === 'tree' ? '从馆藏分类里挑位置' : '四选一，马上分配';

  return (
    <div className={styles.root} data-variant={variant} data-tone={tone} data-reduced={reduced ? 'true' : undefined}>
      <div className={styles.meta}>
        <span>选择 / 登记 · {variant}</span>
        <span>{String(seed).padStart(2, '0')} / {tone}</span>
      </div>

      <div className={styles.panel}>
        <div className={styles.head}>
          <div>
            <span className={styles.kicker}>登记 · 2026 秋季展</span>
            <h3 className={styles.title}>{title}</h3>
          </div>
          <span className={styles.badge}>{variant}</span>
        </div>

        {variant === 'listbox' ? (
          <div className={styles.block}>
            <span className={styles.label}>归属展厅</span>
            <div
              className={styles.listboxWrap}
              onKeyDown={(event) => {
                if (event.key === 'Escape') { setOpen(false); return; }
                if (!open) {
                  if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setOpen(true);
                    focusOption(Math.max(0, VENUES.findIndex((venue) => venue.id === selected)));
                  }
                  return;
                }
                if (event.key === 'ArrowDown') { event.preventDefault(); focusOption((active + 1) % VENUES.length); }
                if (event.key === 'ArrowUp') { event.preventDefault(); focusOption((active - 1 + VENUES.length) % VENUES.length); }
              }}
            >
              <button
                type="button"
                className={styles.trigger}
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
              >
                <span className={styles.triggerName}>{current.name}</span>
                <span className={styles.triggerMeta}>{current.meta}</span>
                <span className={styles.chevron} data-open={open ? 'true' : undefined} aria-hidden="true">⌄</span>
              </button>
              {open ? (
                <ul className={styles.menu} role="listbox" aria-label="归属展厅" ref={menuRef}>
                  {VENUES.map((venue, index) => (
                    <li key={venue.id} role="option" aria-selected={venue.id === selected}>
                      <button
                        type="button"
                        className={styles.option}
                        data-active={index === active ? 'true' : undefined}
                        data-on={venue.id === selected ? 'true' : undefined}
                        onMouseEnter={() => setActive(index)}
                        onClick={() => { setSelected(venue.id); setOpen(false); }}
                      >
                        <span className={styles.optionMark} aria-hidden="true">{venue.id === selected ? '✓' : ''}</span>
                        <span className={styles.optionName}>{venue.name}</span>
                        <span className={styles.optionMeta}>{venue.meta}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <p className={styles.note}>{current.note}。↑↓ 移动，Enter 选定，Esc 收起。</p>
            <div className={styles.summary}><span>已选</span><strong>{current.name}</strong><em>{current.meta}</em></div>
          </div>
        ) : null}

        {variant === 'combobox' ? (
          <div className={styles.block}>
            <span className={styles.label}>搜索展厅</span>
            <div className={styles.comboWrap}>
              <span className={styles.comboIcon} aria-hidden="true">⌕</span>
              <input
                ref={inputRef}
                role="combobox"
                aria-expanded={open}
                aria-controls="venue-list"
                aria-autocomplete="list"
                aria-label="搜索展厅"
                value={query}
                placeholder="输入展厅、楼层或特征"
                onFocus={() => setOpen(true)}
                onChange={(event) => { setQuery(event.target.value); setOpen(true); setActive(0); }}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') { event.preventDefault(); setOpen(true); setActive((active + 1) % Math.max(1, filtered.length)); }
                  if (event.key === 'ArrowUp') { event.preventDefault(); setActive((active - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length)); }
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    const target = filtered[active];
                    if (target) { setSelected(target.id); setQuery(''); setOpen(false); }
                  }
                  if (event.key === 'Escape') { setOpen(false); setQuery(''); }
                }}
              />
              <span className={styles.comboKbd}>↵</span>
            </div>
            {open ? (
              <ul id="venue-list" className={styles.comboList} role="listbox" aria-label="展厅建议">
                {filtered.map((venue, index) => (
                  <li key={venue.id} role="option" aria-selected={venue.id === selected}>
                    <button
                      type="button"
                      className={styles.comboOption}
                      data-active={index === active ? 'true' : undefined}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => { setSelected(venue.id); setQuery(''); setOpen(false); }}
                    >
                      <span>{venue.name}</span>
                      <span className={styles.optionMeta}>{venue.note}</span>
                    </button>
                  </li>
                ))}
                {filtered.length === 0 ? <li className={styles.empty}>没有匹配的展厅，试试「纸本」。</li> : null}
              </ul>
            ) : null}
            <div className={styles.summary}><span>当前归属</span><strong>{current.name}</strong><em>{current.note}</em></div>
          </div>
        ) : null}

        {variant === 'chips' ? (
          <div className={styles.block}>
            <span className={styles.label}>主题归类 · 单选</span>
            <div className={styles.chipWrap} role="group" aria-label="展览主题">
              {THEMES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={styles.chip}
                  data-on={theme === item ? 'true' : undefined}
                  aria-pressed={theme === item}
                  onClick={() => setTheme(item)}
                >
                  <span className={styles.chipDot} aria-hidden="true" />
                  {item}
                </button>
              ))}
            </div>
            <div className={styles.previewCard}>
              <span className={styles.kicker}>展签预览</span>
              <p>《山海之间》<br /><em>{theme}</em> · 纸本 · 2026</p>
              <span className={styles.previewSeal} aria-hidden="true">山海</span>
            </div>
            <p className={styles.note}>一次只能选一个主题；已选主题会立刻写进展签。</p>
          </div>
        ) : null}

        {variant === 'tree' ? (
          <div className={styles.block}>
            <div className={styles.treeHead}>
              <span className={styles.label}>馆藏分类</span>
              <span className={styles.treeCount}>4 类 · 4 件</span>
            </div>
            <ul className={styles.tree} role="tree" aria-label="馆藏分类">
              {TREE.map((node) => (
                <TreeBranch
                  key={node.id}
                  node={node}
                  depth={0}
                  expanded={treeOpen}
                  onToggle={(id) => {
                    const next = new Set(treeOpen);
                    if (next.has(id)) next.delete(id); else next.add(id);
                    setTreeOpen(next);
                  }}
                  selected={leaf}
                  onSelect={(target) => setLeaf(target.id)}
                />
              ))}
            </ul>
            <div className={styles.breadcrumb}><span>馆藏</span><i>/</i><span>{leafName || '未选择'}</span></div>
            <p className={styles.note}>展开分类只改变视野，不改变选择；真正的落点是最后一件作品。</p>
          </div>
        ) : null}

        {variant === 'quick' ? (
          <div className={styles.block}>
            <span className={styles.label}>快速分配 · 数字键 1–4</span>
            <div
              className={styles.quickGrid}
              tabIndex={0}
              role="group"
              aria-label="快速选择展厅，按数字键 1 到 4"
              onKeyDown={(event) => {
                const index = Number(event.key) - 1;
                if (index >= 0 && index < VENUES.length) {
                  event.preventDefault();
                  setQuick(VENUES[index].id);
                }
              }}
            >
              {VENUES.map((venue, index) => (
                <button
                  key={venue.id}
                  type="button"
                  className={styles.tile}
                  data-on={quick === venue.id ? 'true' : undefined}
                  aria-pressed={quick === venue.id}
                  onClick={() => setQuick(venue.id)}
                >
                  <span className={styles.tileKey} aria-hidden="true">{index + 1}</span>
                  <span className={styles.tileName}>{venue.name}</span>
                  <span className={styles.tileMeta}>{venue.meta}</span>
                </button>
              ))}
            </div>
            <div className={styles.quickFoot}>
              <span>已分配</span>
              <strong>{quickCurrent.name}</strong>
              <em>{quickCurrent.note}</em>
            </div>
            <p className={styles.note}>聚焦任一格子后按数字键即可切换，不需要先打开菜单。</p>
          </div>
        ) : null}
      </div>
      <div className={styles.rule} aria-hidden="true" />
    </div>
  );
}
