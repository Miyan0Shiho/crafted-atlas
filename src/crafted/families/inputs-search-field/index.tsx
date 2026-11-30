import { useMemo, useRef, useState } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

type Item = { id: string; title: string; meta: string; kind: string; year: string };

const ITEMS: Item[] = [
  { id: 'A-104', title: '纸本：山谷来信', meta: '纸本 · 46 × 62 cm', kind: '纸本', year: '2024' },
  { id: 'A-108', title: '青绿：九月的河', meta: '绢本 · 38 × 90 cm', kind: '绢本', year: '2023' },
  { id: 'A-112', title: '拓片：城墙北段', meta: '拓片 · 120 × 40 cm', kind: '拓片', year: '2022' },
  { id: 'A-117', title: '手稿：未寄出的信', meta: '手稿 · 21 × 29 cm', kind: '手稿', year: '2024' },
  { id: 'A-121', title: '纸本：潮汐练习', meta: '纸本 · 30 × 30 cm', kind: '纸本', year: '2023' },
];

const KINDS = ['全部', '纸本', '绢本', '拓片', '手稿'];
const YEARS = ['全部', '2024', '2023', '2022 及更早'];
const HOT = ['纸本 山谷', '拓片', 'A-12'];
const COMMANDS = [
  { label: '打开上次检索', hint: '⌘1' },
  { label: '按媒介筛选', hint: '⌘2' },
  { label: '导出检索结果', hint: '⌘3' },
  { label: '切换到编号检索', hint: '⌘4' },
  { label: '清空并重新开始', hint: '⌘0' },
];

const search = (query: string) => {
  const q = query.trim().toLowerCase();
  if (!q) return ITEMS;
  return ITEMS.filter((item) => (item.title + item.meta + item.id + item.kind).toLowerCase().includes(q));
};

export default function SearchField({ variant, tone, reduced, seed }: CraftedProps) {
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [flash, setFlash] = useState('');
  const [kind, setKind] = useState('全部');
  const [year, setYear] = useState('全部');
  const [recents, setRecents] = useState(['纸本 山谷', '拓片 城墙', '2024 秋季']);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => search(value), [value]);

  const filteredItems = results.filter((item) => {
    const kindOk = kind === '全部' || item.kind === kind;
    const yearOk = year === '全部' || (year === '2022 及更早' ? item.year === '2022' : item.year === year);
    return kindOk && yearOk;
  });

  const commands = COMMANDS.filter((item) => item.label.includes(value) || item.hint.includes(value));
  const cursor = Math.min(active, Math.max(0, commands.length - 1));

  const pick = (item: Item) => setFlash('已打开 ' + item.id + ' · ' + item.title);
  const title = variant === 'inline' ? '在馆藏里找一件作品' : variant === 'expand' ? '把搜索展开' : variant === 'command' ? '用键盘调出检索' : variant === 'filter' ? '先筛选，再搜索' : '从最近一次开始';

  return (
    <div className={styles.root} data-variant={variant} data-tone={tone} data-reduced={reduced ? 'true' : undefined}>
      <div className={styles.meta}>
        <span>检索 / {variant} · 搜索字段</span>
        <span>{String(seed).padStart(2, '0')} / {tone}</span>
      </div>

      <div className={styles.panel}>
        {variant !== 'inline' ? <h3 className={styles.title}>{title}</h3> : null}

        {variant === 'inline' ? (
          <div className={styles.inlineBlock}>
            <span className={styles.kicker}>馆藏总目 · 128 件</span>
            <p className={styles.inlineLine}>
              在全部藏品中，寻找
              <span className={styles.inlineField}>
                <input
                  aria-label="搜索馆藏"
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  placeholder="纸本、拓片或编号"
                />
              </span>
              相关的记录。
            </p>
            <div className={styles.inlineResults}>
              {results.slice(0, 3).map((item) => (
                <button key={item.id} type="button" className={styles.row} onClick={() => pick(item)}>
                  <span className={styles.rowId}>{item.id}</span>
                  <span className={styles.rowTitle}>{item.title}</span>
                  <span className={styles.rowMeta}>{item.meta}</span>
                </button>
              ))}
              {results.length === 0 ? <p className={styles.empty}>没有匹配的记录。换一个媒介或编号试试。</p> : null}
            </div>
            <p className={styles.status} role="status">{flash || (value ? '共 ' + results.length + ' 条匹配' : '输入任意字词，列表实时收窄。')}</p>
          </div>
        ) : null}

        {variant === 'expand' ? (
          <div className={styles.expandBlock}>
            <div className={styles.expandBar} data-open={open ? 'true' : undefined}>
              <button
                type="button"
                className={styles.expandBtn}
                aria-expanded={open}
                aria-label="展开搜索"
                onClick={() => {
                  setOpen(!open);
                  if (!open) window.setTimeout(() => inputRef.current?.focus(), 40);
                }}
              >
                <span aria-hidden="true">⌕</span>
              </button>
              <input
                ref={inputRef}
                className={styles.expandInput}
                aria-label="搜索馆藏"
                value={value}
                tabIndex={open ? 0 : -1}
                placeholder="输入关键词"
                onChange={(event) => setValue(event.target.value)}
                onFocus={() => setOpen(true)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    event.preventDefault();
                    setOpen(false);
                    setValue('');
                  }
                }}
              />
              <button type="button" className={styles.keyHint} onClick={() => setOpen(false)}>Esc</button>
            </div>
            {open ? (
              <div className={styles.expandPanel}>
                <span className={styles.groupLabel}>热门检索</span>
                <div className={styles.hotRow}>
                  {HOT.map((hot) => (
                    <button key={hot} type="button" className={styles.hotTag} onClick={() => setValue(hot)}>{hot}</button>
                  ))}
                </div>
                <div className={styles.compactResults}>
                  {results.slice(0, 3).map((item) => (
                    <button key={item.id} type="button" className={styles.row} onClick={() => pick(item)}>
                      <span className={styles.rowId}>{item.id}</span>
                      <span className={styles.rowTitle}>{item.title}</span>
                    </button>
                  ))}
                  {results.length === 0 ? <p className={styles.empty}>没有结果。试试「纸本」。</p> : null}
                </div>
                <p className={styles.status} role="status">{flash || (value ? '共 ' + results.length + ' 条匹配 · 继续输入收窄' : '输入后立即检索。')}</p>
              </div>
            ) : (
              <p className={styles.collapsedHint}>点击放大镜展开；再次收起不会丢失关键词。</p>
            )}
          </div>
        ) : null}

        {variant === 'command' ? (
          <div className={styles.cmdBlock}>
            <div className={styles.cmdBar}>
              <span className={styles.cmdMod} aria-hidden="true">⌘K</span>
              <input
                aria-label="检索命令"
                value={value}
                placeholder="输入命令或关键词"
                onChange={(event) => { setValue(event.target.value); setActive(0); }}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    setActive(commands.length ? (cursor + 1) % commands.length : 0);
                  } else if (event.key === 'ArrowUp') {
                    event.preventDefault();
                    setActive(commands.length ? (cursor - 1 + commands.length) % commands.length : 0);
                  } else if (event.key === 'Enter') {
                    event.preventDefault();
                    const target = commands[cursor];
                    if (target) {
                      setFlash('已执行：' + target.label);
                      setValue('');
                      setActive(0);
                    }
                  } else if (event.key === 'Escape') {
                    setValue('');
                    setActive(0);
                  }
                }}
              />
            </div>
            <span className={styles.groupLabel}>{value ? '匹配命令' : '全部命令'}</span>
            <ul className={styles.cmdList} role="listbox" aria-label="检索命令">
              {commands.map((command, index) => (
                <li key={command.label} role="option" aria-selected={index === cursor}>
                  <button
                    type="button"
                    className={styles.cmdRow}
                    data-active={index === cursor ? 'true' : undefined}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => { setFlash('已执行：' + command.label); setValue(''); }}
                  >
                    <span>{command.label}</span>
                    <span className={styles.cmdHint}>{command.hint}</span>
                  </button>
                </li>
              ))}
              {commands.length === 0 ? <li><p className={styles.empty}>没有可用命令。</p></li> : null}
            </ul>
            <p className={styles.status} role="status">{flash || '↑↓ 选择 · Enter 执行 · Esc 重置'}</p>
          </div>
        ) : null}

        {variant === 'filter' ? (
          <div className={styles.filterBlock}>
            <div className={styles.filterTop}>
              <span className={styles.filterIcon} aria-hidden="true">⌕</span>
              <input
                aria-label="搜索馆藏"
                value={value}
                placeholder="标题、编号或材质"
                onChange={(event) => setValue(event.target.value)}
              />
              <span className={styles.filterCount}>{String(filteredItems.length).padStart(2, '0')} 件</span>
            </div>
            <div className={styles.facetRow}>
              <span className={styles.facetLabel}>媒介</span>
              {KINDS.map((option) => (
                <button key={option} type="button" className={styles.facet} data-on={kind === option ? 'true' : undefined} onClick={() => setKind(option)}>{option}</button>
              ))}
            </div>
            <div className={styles.facetRow}>
              <span className={styles.facetLabel}>年代</span>
              {YEARS.map((option) => (
                <button key={option} type="button" className={styles.facet} data-on={year === option ? 'true' : undefined} onClick={() => setYear(option)}>{option}</button>
              ))}
            </div>
            <ul className={styles.filterList}>
              {filteredItems.map((item) => (
                <li key={item.id}>
                  <button type="button" className={styles.row} onClick={() => pick(item)}>
                    <span className={styles.rowId}>{item.id}</span>
                    <span className={styles.rowTitle}>{item.title}</span>
                    <span className={styles.rowMeta}>{item.kind} · {item.year}</span>
                  </button>
                </li>
              ))}
              {filteredItems.length === 0 ? <li><p className={styles.empty}>当前筛选没有结果，放宽一个条件看看。</p></li> : null}
            </ul>
            <p className={styles.status} role="status">{flash || '筛选条件与关键词同时生效。'}</p>
          </div>
        ) : null}

        {variant === 'recent' ? (
          <div className={styles.recentBlock}>
            <div className={styles.recentHead}>
              <span className={styles.groupLabel}>最近搜索</span>
              <button type="button" className={styles.clearBtn} onClick={() => { setRecents([]); setFlash('最近搜索已清空'); }}>全部清除</button>
            </div>
            <ul className={styles.recentList}>
              {recents.map((recent, index) => (
                <li key={recent + index}>
                  <button type="button" className={styles.recentFill} onClick={() => setValue(recent)}>
                    <span className={styles.recentIndex}>{String(index + 1).padStart(2, '0')}</span>
                    <span>{recent}</span>
                  </button>
                  <button
                    type="button"
                    className={styles.recentX}
                    aria-label={'移除 ' + recent}
                    onClick={() => setRecents(recents.filter((entry) => entry !== recent))}
                  >×</button>
                </li>
              ))}
              {recents.length === 0 ? <li className={styles.empty}>还没有最近搜索。</li> : null}
            </ul>
            <div className={styles.recentField}>
              <input
                aria-label="新的搜索"
                value={value}
                placeholder="输入新的关键词，按 Enter 记住"
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && value.trim()) {
                    event.preventDefault();
                    setRecents([value.trim(), ...recents.filter((entry) => entry !== value.trim())].slice(0, 4));
                    setFlash('已记住「' + value.trim() + '」');
                    setValue('');
                  }
                }}
              />
              <span aria-hidden="true">↵</span>
            </div>
            {value ? (
              <div className={styles.compactResults}>
                {results.map((item) => (
                  <button key={item.id} type="button" className={styles.row} onClick={() => pick(item)}>
                    <span className={styles.rowId}>{item.id}</span>
                    <span className={styles.rowTitle}>{item.title}</span>
                    <span className={styles.rowMeta}>{item.meta}</span>
                  </button>
                ))}
                {results.length === 0 ? <p className={styles.empty}>没有结果，按 Enter 仍可记住这次搜索。</p> : null}
              </div>
            ) : null}
            <p className={styles.status} role="status">{flash || '空状态下，历史本身就是入口。'}</p>
          </div>
        ) : null}
      </div>
      <div className={styles.rule} aria-hidden="true" />
    </div>
  );
}
