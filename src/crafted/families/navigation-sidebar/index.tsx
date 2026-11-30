import { useMemo, useState } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

type IconName = 'home' | 'folder' | 'inbox' | 'doc' | 'box' | 'gear' | 'search' | 'plus';

function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, React.ReactNode> = {
    home: <path d="M4 10.5 12 4l8 6.5V20h-6v-5h-4v5H4z" />,
    folder: <path d="M3 6h7l2 2.5h9V20H3z" />,
    inbox: <><path d="M4 5h16v9h-4l-2 3h-4l-2-3H4z" /><path d="M4 14v5h16v-5" /></>,
    doc: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v5h4" /></>,
    box: <><path d="M3 7l9-4 9 4v10l-9 4-9-4z" /><path d="M3 7l9 4 9-4M12 11v10" /></>,
    gear: <><circle cx="12" cy="12" r="3.2" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></>,
    search: <><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
  };
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

type Item = { id: string; label: string; icon: IconName; badge?: string };
type Group = { title: string; items: Item[] };

const GROUPS: Group[] = [
  {
    title: '工作',
    items: [
      { id: 'home', label: '工作台', icon: 'home' },
      { id: 'projects', label: '项目', icon: 'folder', badge: '4' },
      { id: 'inbox', label: '收件箱', icon: 'inbox', badge: '12' },
    ],
  },
  {
    title: '内容',
    items: [
      { id: 'docs', label: '文档库', icon: 'doc' },
      { id: 'archive', label: '归档', icon: 'box' },
    ],
  },
  {
    title: '系统',
    items: [{ id: 'settings', label: '设置', icon: 'gear' }],
  },
];

type TreeNode = Item & { children?: TreeNode[] };

const TREE: TreeNode[] = [
  { id: 'home', label: '工作台', icon: 'home' },
  {
    id: 'projects',
    label: '项目',
    icon: 'folder',
    children: [
      {
        id: 'brand',
        label: '品牌重塑',
        icon: 'folder',
        children: [
          { id: 'logo', label: '标志使用', icon: 'doc' },
          { id: 'color', label: '色彩系统', icon: 'doc' },
          { id: 'type', label: '字体规范', icon: 'doc' },
        ],
      },
      { id: 'site', label: '产品官网', icon: 'doc' },
      { id: 'spring', label: '春季发布会', icon: 'doc' },
    ],
  },
  { id: 'docs', label: '文档库', icon: 'doc' },
  { id: 'archive', label: '归档', icon: 'box' },
  { id: 'settings', label: '设置', icon: 'gear' },
];

const DOCS = [
  { title: '把春天折进一本册子', kind: '随笔', date: '03.21' },
  { title: '标志使用规范 · 2024 修订', kind: '规范', date: '03.19' },
  { title: '江南采风路线与预算', kind: '计划', date: '03.18' },
  { title: '四月内容排期草案', kind: '排期', date: '03.15' },
];

const ALL: Item[] = GROUPS.flatMap((group) => group.items);

function findLabel(id: string): string {
  let found = '工作台';
  const walk = (nodes: TreeNode[]) => {
    nodes.forEach((node) => {
      if (node.id === id) found = node.label;
      if (node.children) walk(node.children);
    });
  };
  walk(TREE);
  return found;
}

export default function Sidebar({ variant, tone, reduced, seed }: CraftedProps) {
  const [open, setOpen] = useState(variant !== 'rail');
  const [active, setActive] = useState('home');
  const [expanded, setExpanded] = useState<string[]>(['projects', 'brand']);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);

  const activeLabel = useMemo(() => findLabel(active), [active]);
  const filtered = useMemo(
    () => ALL.filter((item) => !query.trim() || item.label.includes(query.trim())),
    [query],
  );

  const toggle = (id: string) =>
    setExpanded((prev) => (prev.includes(id) ? prev.filter((key) => key !== id) : [...prev, id]));

  const activate = (id: string) => {
    setActive(id);
    if (variant === 'rail') setOpen(false);
  };

  const renderTree = (nodes: TreeNode[], depth = 0): React.ReactNode =>
    nodes.map((node) => {
      const hasChildren = Boolean(node.children?.length);
      const isOpen = expanded.includes(node.id);
      return (
        <div key={node.id} className={styles.treeBranch}>
          <button
            type="button"
            className={styles.item}
            style={depth ? { paddingLeft: 12 + depth * 16 } : undefined}
            data-active={active === node.id ? 'true' : undefined}
            aria-expanded={hasChildren ? isOpen : undefined}
            aria-label={node.label}
            onClick={() => {
              setActive(node.id);
              if (hasChildren) toggle(node.id);
            }}
          >
            <span className={styles.itemIcon}>{hasChildren ? (isOpen ? <span className={styles.chev}>−</span> : <span className={styles.chev}>+</span>) : <Icon name={node.icon} />}</span>
            <span className={styles.label}>{node.label}</span>
            {hasChildren && isOpen && node.children ? <span className={styles.count}>{node.children.length}</span> : null}
          </button>
          {hasChildren && isOpen ? (
            <div className={styles.treeChildren}>{renderTree(node.children || [], depth + 1)}</div>
          ) : null}
        </div>
      );
    });

  const renderGroups = () =>
    GROUPS.map((group) => (
      <div key={group.title} className={styles.group}>
        <p className={styles.groupTitle}>{group.title}</p>
        {group.items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={styles.item}
            data-active={active === item.id ? 'true' : undefined}
            aria-label={item.label}
            title={item.label}
            onClick={() => activate(item.id)}
          >
            <span className={styles.itemIcon}><Icon name={item.icon} /></span>
            <span className={styles.label}>{item.label}</span>
            {item.badge ? <span className={styles.badge}>{item.badge}</span> : null}
          </button>
        ))}
      </div>
    ));

  const renderCommand = () => (
    <div className={styles.command}>
      <div className={styles.searchBox}>
        <Icon name="search" />
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setCursor(0);
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setCursor((value) => Math.min(filtered.length - 1, value + 1));
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              setCursor((value) => Math.max(0, value - 1));
            } else if (event.key === 'Enter' && filtered[cursor]) {
              event.preventDefault();
              activate(filtered[cursor].id);
            } else if (event.key === 'Escape') {
              setQuery('');
            }
          }}
          placeholder="搜索文档或页面"
          aria-label="搜索导航"
          aria-controls="side-results"
        />
        <kbd>⌘K</kbd>
      </div>
      <p className={styles.resultHint}>{query ? '匹配 ' + filtered.length + ' 项' : '常用页面'}</p>
      <div id="side-results" role="listbox" aria-label="搜索结果" className={styles.results}>
        {filtered.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="option"
            aria-selected={active === item.id}
            className={styles.result}
            data-cursor={index === cursor ? 'true' : undefined}
            onPointerEnter={() => setCursor(index)}
            onClick={() => activate(item.id)}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
            <span className={styles.resultPath}>山海文馆 / {item.label}</span>
          </button>
        ))}
        {filtered.length === 0 ? <p className={styles.empty}>没有找到「{query}」</p> : null}
      </div>
    </div>
  );

  return (
    <div
      className={styles.frame}
      data-variant={variant}
      data-tone={tone}
      data-open={open ? 'true' : 'false'}
      data-reduced={reduced ? 'true' : undefined}
    >
      <aside className={styles.sidebar} aria-label="侧栏">
        <div className={styles.brand}>
          <span className={styles.mark}>山</span>
          <span className={styles.brandText}>
            山海文馆
            <em>工作空间</em>
          </span>
          <button
            type="button"
            className={styles.toggle}
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? '收起侧栏' : '展开侧栏'}
          >
            {open ? '«' : '»'}
          </button>
        </div>

        <nav className={styles.nav}>
          {variant === 'nested'
            ? renderTree(TREE)
            : variant === 'command'
              ? renderCommand()
              : (variant === 'expanded' || open) && variant !== 'rail'
                ? renderGroups()
                : ALL.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={styles.item}
                      data-active={active === item.id ? 'true' : undefined}
                      aria-label={item.label}
                      title={item.label}
                      onClick={() => activate(item.id)}
                    >
                      <span className={styles.itemIcon}><Icon name={item.icon} /></span>
                      <span className={styles.label}>{item.label}</span>
                    </button>
                  ))}
        </nav>

        <div className={styles.sideFoot}>
          <span className={styles.avatar}>林</span>
          <span className={styles.user}>
            林砚
            <em>编辑 · 在线</em>
          </span>
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.titleBlock}>
            <p className={styles.crumb}>山海文馆 / 文档库 / {activeLabel}</p>
            <h1>{activeLabel}</h1>
          </div>
          <div className={styles.topActions}>
            {variant === 'floating' ? (
              <button type="button" className={styles.ghost} onClick={() => setOpen((value) => !value)} aria-expanded={open}>
                {open ? '隐藏导航' : '显示导航'}
              </button>
            ) : null}
            <button type="button" className={styles.primary} aria-label="新建文档">
              <Icon name="plus" />
              <span>新建</span>
            </button>
          </div>
        </header>

        <div className={styles.content}>
          <article className={styles.feature}>
            <p className={styles.kicker}>最近编辑 · 12 分钟前</p>
            <h2>把春天折进一本册子</h2>
            <p className={styles.excerpt}>
              三月的江南适合慢一点走。桥洞下的水声、晒在檐下的蓝布、早市收摊前最后一屉青团，都值得被记下来。这一册不急，先把看过的都收好。
            </p>
            <div className={styles.byline}>
              <span>4,200 字</span>
              <span>林砚</span>
              <span>2024.03.21</span>
            </div>
          </article>

          <section className={styles.recent} aria-label="最近文档">
            <div className={styles.recentHead}>
              <span>最近文档</span>
              <span>{String(seed).padStart(2, '0')} / 04</span>
            </div>
            <ul>
              {DOCS.map((doc) => (
                <li key={doc.title}>
                  <span className={styles.docDot} aria-hidden="true" />
                  <span className={styles.docTitle}>{doc.title}</span>
                  <span className={styles.docKind}>{doc.kind}</span>
                  <span className={styles.docDate}>{doc.date}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}
