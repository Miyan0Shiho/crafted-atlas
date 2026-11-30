import { useEffect, useRef, useState } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const ARTICLES = [
  { title: '石桥下的水声', column: '城市', place: '同里', date: '03.21' },
  { title: '早市收摊前的最后一屉', column: '日常', place: '西塘', date: '03.20' },
  { title: '沿河而居的第七年', column: '人物', place: '乌镇', date: '03.19' },
  { title: '一条巷子的两种下午', column: '城市', place: '苏州', date: '03.18' },
  { title: '做伞的人', column: '手艺', place: '杭州', date: '03.17' },
  { title: '船坞里的黄昏', column: '影像', place: '湖州', date: '03.16' },
  { title: '旧书店的猫', column: '日常', place: '南浔', date: '03.15' },
  { title: '春日晒场', column: '影像', place: '震泽', date: '03.14' },
  { title: '桥上摆摊的夫妇', column: '人物', place: '周庄', date: '03.13' },
  { title: '一碗面的清晨', column: '日常', place: '黎里', date: '03.12' },
  { title: '退潮之后的石阶', column: '城市', place: '锦溪', date: '03.11' },
  { title: '采桑的人', column: '手艺', place: '震泽', date: '03.10' },
  { title: '廊棚下的棋局', column: '城市', place: '西塘', date: '03.09' },
  { title: '河边的洗衣石', column: '日常', place: '同里', date: '03.08' },
  { title: '木作铺的最后一单', column: '手艺', place: '苏州', date: '03.07' },
  { title: '春天里的第一网', column: '影像', place: '太湖', date: '03.06' },
  { title: '巷口修表匠', column: '人物', place: '乌镇', date: '03.05' },
  { title: '雨季前的屋顶', column: '城市', place: '南浔', date: '03.04' },
];

const PAGE_SIZE = 2;
const TOTAL_PAGES = Math.ceil(ARTICLES.length / PAGE_SIZE);

const SLIDES = [
  { tag: '封面故事', title: '石桥下的水声', text: '三月的雨把桥面洗得发亮。蹲下来听，水声比船橹更早抵达。', place: '同里 · 03.21', tone: 'linear-gradient(140deg, color-mix(in srgb, var(--c-accent) 32%, var(--c-surface)), var(--c-bg-2))' },
  { tag: '人物', title: '做伞的人', text: '竹骨要削到透光，桐油要刷三遍。老周说，伞是替人挡雨的，不能急。', place: '杭州 · 03.17', tone: 'linear-gradient(140deg, color-mix(in srgb, var(--c-fg) 16%, var(--c-surface)), var(--c-bg-2))' },
  { tag: '影像', title: '春天里的第一网', text: '清晨五点，太湖的雾还没散。船头的灯是整片水面唯一的光。', place: '太湖 · 03.06', tone: 'linear-gradient(140deg, color-mix(in srgb, var(--c-accent) 18%, var(--c-surface)), var(--c-bg))' },
  { tag: '街巷', title: '廊棚下的棋局', text: '雨落在瓦上，棋子落在木板上。两件事都不着急，一下午很长。', place: '西塘 · 03.09', tone: 'linear-gradient(140deg, color-mix(in srgb, var(--c-fg) 9%, var(--c-surface)), var(--c-bg-2))' },
];

const CHAPTERS = [
  {
    title: '第一章 · 水边',
    sub: '桥、船与潮湿的石阶',
    range: [0, 4] as [number, number],
    intro: '水是这座镇子的钟。船来船往，石阶上的水位线一天里要换三次。',
  },
  {
    title: '第二章 · 手艺',
    sub: '伞骨、木作与一双慢手',
    range: [4, 9] as [number, number],
    intro: '手艺人的时间按件计算，不按小时。一件做完，春天已经过了一半。',
  },
  {
    title: '第三章 · 街巷',
    sub: '廊棚、棋局与晒衣竿',
    range: [8, 14] as [number, number],
    intro: '巷子窄，声音传得远。谁家炒了青团，整条街都知道。',
  },
  {
    title: '第四章 · 归途',
    sub: '船坞、屋顶与最后一网',
    range: [13, 18] as [number, number],
    intro: '离开之前，再看一眼船坞。黄昏把水面折成两半，像一本合上的册子。',
  },
];

type PageToken = number | 'gap';

function pageTokens(current: number, total: number): PageToken[] {
  if (total <= 9) return Array.from({ length: total }, (_, index) => index + 1);
  const keep = new Set([1, total, current, current - 1, current + 1]);
  const sorted = [...keep].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const tokens: PageToken[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) tokens.push('gap');
    tokens.push(page);
  });
  return tokens;
}

function ArticleList({ start, count }: { start: number; count: number }) {
  const items = ARTICLES.slice(start, start + count);
  return (
    <ol className={styles.list}>
      {items.map((article, index) => (
        <li key={article.title}>
          <span className={styles.listIndex}>{String(start + index + 1).padStart(2, '0')}</span>
          <div className={styles.listText}>
            <h3>{article.title}</h3>
            <p>{article.column} · {article.place} · {article.date}</p>
          </div>
          <span className={styles.listArrow} aria-hidden="true">↗</span>
        </li>
      ))}
    </ol>
  );
}

export default function Pagination({ variant, tone, reduced, seed }: CraftedProps) {
  const [page, setPage] = useState(1);
  const [slide, setSlide] = useState(0);
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [chapter, setChapter] = useState(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const loadMore = () => {
    if (loading || count >= ARTICLES.length) return;
    setLoading(true);
    timer.current = window.setTimeout(() => {
      setCount((value) => Math.min(ARTICLES.length, value + 4));
      setLoading(false);
    }, reduced ? 120 : 620);
  };

  const clampPage = (value: number) => Math.min(TOTAL_PAGES, Math.max(1, value));

  return (
    <div className={styles.root} data-variant={variant} data-tone={tone}>
      <div className={styles.meta}>
        <span>导航 · 分页</span>
        <span>{String(seed).padStart(2, '0')} · 城市观察 18</span>
      </div>

      <div className={styles.sheet}>
        <header className={styles.masthead}>
          <div>
            <p className={styles.eyebrow}>CITY OBSERVER / 春季合辑</p>
            <h1>城市观察</h1>
          </div>
          <div className={styles.issue}>
            <span>第 18 期</span>
            <span>2024 / 03</span>
          </div>
        </header>

        <div className={styles.body}>
          {variant === 'numbers' ? (
            <div key={page} className={styles.pageBody}>
              <div className={styles.bodyHead}>
                <span>第 {page} 页 / 共 {TOTAL_PAGES} 页</span>
                <span>18 篇中的 {(page - 1) * PAGE_SIZE + 1}—{Math.min(ARTICLES.length, page * PAGE_SIZE)} 篇</span>
              </div>
              <ArticleList start={(page - 1) * PAGE_SIZE} count={PAGE_SIZE} />
            </div>
          ) : null}

          {variant === 'dots' ? (
            <div className={styles.carousel}>
              <article key={slide} className={styles.slide}>
                <div className={styles.slideArt} style={{ background: SLIDES[slide].tone }}>
                  <span className={styles.slideTag}>{SLIDES[slide].tag}</span>
                  <span className={styles.slidePlace}>{SLIDES[slide].place}</span>
                </div>
                <div className={styles.slideText}>
                  <h2>{SLIDES[slide].title}</h2>
                  <p>{SLIDES[slide].text}</p>
                  <span className={styles.slideCount}>{String(slide + 1).padStart(2, '0')} / 04</span>
                </div>
              </article>
            </div>
          ) : null}

          {variant === 'infinite' ? (
            <div className={styles.feed} onScroll={(event) => {
              const el = event.currentTarget;
              if (el.scrollHeight - el.scrollTop - el.clientHeight < 28) loadMore();
            }}>
              <ol className={styles.list}>
                {ARTICLES.slice(0, count).map((article, index) => (
                  <li key={article.title}>
                    <span className={styles.listIndex}>{String(index + 1).padStart(2, '0')}</span>
                    <div className={styles.listText}>
                      <h3>{article.title}</h3>
                      <p>{article.column} · {article.place} · {article.date}</p>
                    </div>
                    <span className={styles.listArrow} aria-hidden="true">↗</span>
                  </li>
                ))}
              </ol>
              {loading ? (
                <div className={styles.loadingRow} aria-live="polite">
                  <span className={styles.loadDot} /> 正在续上下一段…
                </div>
              ) : null}
              {count >= ARTICLES.length ? (
                <p className={styles.end}>已全部读完 · 共 {ARTICLES.length} 篇</p>
              ) : null}
            </div>
          ) : null}

          {variant === 'scrub' ? (
            <div className={styles.scrubBody}>
              <div className={styles.scrubRead}>
                <p className={styles.scrubLabel}>当前位置</p>
                <div className={styles.scrubPage}>
                  <strong>{String(page).padStart(2, '0')}</strong>
                  <span>/ {String(TOTAL_PAGES).padStart(2, '0')} 页</span>
                </div>
                <p className={styles.scrubTitle}>{ARTICLES[(page - 1) * PAGE_SIZE].title}</p>
                <p className={styles.scrubMeta}>
                  {ARTICLES[(page - 1) * PAGE_SIZE].column} · {ARTICLES[(page - 1) * PAGE_SIZE].place}
                </p>
              </div>
              <div className={styles.scrubTrack}>
                <input
                  type="range"
                  min={1}
                  max={TOTAL_PAGES}
                  step={1}
                  value={page}
                  onChange={(event) => setPage(clampPage(Number(event.target.value)))}
                  aria-label="拖拽跳转页码"
                  className={styles.range}
                  style={{ '--p': ((page - 1) / (TOTAL_PAGES - 1)) * 100 + '%' } as React.CSSProperties}
                />
                <div className={styles.ticks} aria-hidden="true">
                  {Array.from({ length: TOTAL_PAGES }, (_, index) => (
                    <span key={index} data-on={index < page ? 'true' : undefined} />
                  ))}
                </div>
                <div className={styles.tickLabels} aria-hidden="true">
                  <span>01</span>
                  <span>04</span>
                  <span>07</span>
                  <span>{TOTAL_PAGES}</span>
                </div>
              </div>
            </div>
          ) : null}

          {variant === 'chapters' ? (
            <div className={styles.chapterBody}>
              <div className={styles.chapterHead}>
                <div>
                  <p className={styles.scrubLabel}>阅读进度 {Math.round(((chapter + 1) / CHAPTERS.length) * 100)}%</p>
                  <h2>{CHAPTERS[chapter].title}</h2>
                  <p className={styles.chapterSub}>{CHAPTERS[chapter].sub}</p>
                </div>
                <div className={styles.progress} aria-hidden="true">
                  <span style={{ transform: 'scaleX(' + ((chapter + 1) / CHAPTERS.length) + ')' }} />
                </div>
              </div>
              <p className={styles.chapterIntro}>{CHAPTERS[chapter].intro}</p>
              <ArticleList
                start={CHAPTERS[chapter].range[0]}
                count={CHAPTERS[chapter].range[1] - CHAPTERS[chapter].range[0]}
              />
            </div>
          ) : null}
        </div>

        <footer className={styles.footer}>
          {variant === 'numbers' ? (
            <nav className={styles.pager} aria-label="分页">
              <button type="button" className={styles.arrow} onClick={() => setPage((value) => clampPage(value - 1))} disabled={page === 1} aria-label="上一页">←</button>
              {pageTokens(page, TOTAL_PAGES).map((token, index) =>
                token === 'gap' ? (
                  <span key={'gap-' + index} className={styles.gap}>…</span>
                ) : (
                  <button
                    key={token}
                    type="button"
                    className={styles.pageButton}
                    aria-current={token === page ? 'page' : undefined}
                    onClick={() => setPage(token)}
                  >
                    {String(token).padStart(2, '0')}
                  </button>
                ),
              )}
              <button type="button" className={styles.arrow} onClick={() => setPage((value) => clampPage(value + 1))} disabled={page === TOTAL_PAGES} aria-label="下一页">→</button>
            </nav>
          ) : null}

          {variant === 'dots' ? (
            <div className={styles.dotBar}>
              <button type="button" className={styles.arrow} onClick={() => setSlide((value) => (value + SLIDES.length - 1) % SLIDES.length)} aria-label="上一条">←</button>
              <div className={styles.dots} role="tablist" aria-label="专题页">
                {SLIDES.map((item, index) => (
                  <button
                    key={item.title}
                    type="button"
                    role="tab"
                    aria-selected={slide === index}
                    aria-label={item.title}
                    className={styles.dot}
                    onClick={() => setSlide(index)}
                  />
                ))}
              </div>
              <span className={styles.sideNote}>{SLIDES[slide].place}</span>
              <button type="button" className={styles.arrow} onClick={() => setSlide((value) => (value + 1) % SLIDES.length)} aria-label="下一条">→</button>
            </div>
          ) : null}

          {variant === 'infinite' ? (
            <div className={styles.infiniteBar}>
              <span>已加载 {count} / {ARTICLES.length} 篇</span>
              <button
                type="button"
                className={styles.more}
                onClick={loadMore}
                disabled={loading || count >= ARTICLES.length}
              >
                {count >= ARTICLES.length ? '已经到底了' : loading ? '加载中…' : '继续加载'}
              </button>
            </div>
          ) : null}

          {variant === 'scrub' ? (
            <div className={styles.scrubBar}>
              <button type="button" className={styles.arrow} onClick={() => setPage((value) => clampPage(value - 1))} disabled={page === 1} aria-label="上一页">←</button>
              <span className={styles.scrubHint}>拖动滑块跳转，松手即定位</span>
              <button type="button" className={styles.arrow} onClick={() => setPage((value) => clampPage(value + 1))} disabled={page === TOTAL_PAGES} aria-label="下一页">→</button>
            </div>
          ) : null}

          {variant === 'chapters' ? (
            <div className={styles.chapterBar}>
              <div className={styles.chapterTabs} role="tablist" aria-label="章节">
                {CHAPTERS.map((item, index) => (
                  <button
                    key={item.title}
                    type="button"
                    role="tab"
                    aria-selected={chapter === index}
                    className={styles.chapterTab}
                    onClick={() => setChapter(index)}
                  >
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    {item.title.split(' · ')[1]}
                  </button>
                ))}
              </div>
              <div className={styles.chapterArrows}>
                <button type="button" className={styles.arrow} onClick={() => setChapter((value) => Math.max(0, value - 1))} disabled={chapter === 0} aria-label="上一章">←</button>
                <button type="button" className={styles.arrow} onClick={() => setChapter((value) => Math.min(CHAPTERS.length - 1, value + 1))} disabled={chapter === CHAPTERS.length - 1} aria-label="下一章">→</button>
              </div>
            </div>
          ) : null}
        </footer>
      </div>
    </div>
  );
}
