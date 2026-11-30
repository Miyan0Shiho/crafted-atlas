import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const COMMENTS = [
  { who: '阿禾', when: '14:06', text: '我外婆也这样做，只是最后会淋一勺猪油，香气能压住整条弄堂。' },
  { who: '陈见山', when: '13:41', text: '春笋要先焯水去涩，腊肉选五花，肥的部分煸到透明再下笋。' },
  { who: '小满', when: '12:58', text: '按这个方子做了，砂锅小火四十分钟，汤是奶白色的。' },
];

const LINES = [
  '从临安的山坳出发，春笋要坐两个小时的中巴，才能到杭州的菜场。',
  '外婆把笋壳一层层剥开，像拆一封来自山里的信，指尖留下清苦的汁。',
  '腊肉是去年冬天腌的，挂在灶台上方，被柴火熏成深褐色。',
  '铁锅烧热，先煸腊肉，油慢慢渗出来，笋块倒进去，发出很轻的响声。',
  '加水，盖盖，小火。等待的时间里，厨房只剩下咕嘟声和窗外的雨。',
  '四十分钟后开盖，汤色微黄，笋还脆着。这一锅，够吃两顿。',
];

const WIDTHS = ['96%', '88%', '72%', '93%', '64%'];

function Frame({ variant, tone, seed, caption, children }: {
  variant: string;
  tone: string;
  seed: number;
  caption: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={styles.root} data-variant={variant} data-tone={tone}>
      <header className={styles.meta}>
        <span>FEEDBACK / 骨架屏</span>
        <span>{String(seed).padStart(2, '0')} · {tone}</span>
      </header>
      <div className={styles.head}>
        <h2 className={styles.title}>慢食志 · 第 12 期</h2>
        <p className={styles.deck}>内容还没到，但版面的重量、节奏与呼吸可以先到。</p>
      </div>
      <div className={styles.body}>{children}</div>
      <footer className={styles.foot}>
        <span className={styles.caption}>{caption}</span>
        <span className={styles.issue}>NO.12 / 四月刊 / 杭州</span>
      </footer>
    </div>
  );
}

function ShimmerPanel({ tone, seed }: { tone: string; seed: number }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <Frame variant="shimmer" tone={tone} seed={seed} caption={loaded ? '正文已到位。微光只在等待时存在。' : '微光沿着轮廓移动，告诉读者结构是可信的。'}>
      <article className={styles.story} data-loaded={loaded}>
        <div className={styles.storyCover}>
          {loaded ? (
            <div className={styles.coverArt}>
              <span>春笋</span>
              <em>山野 · 四月</em>
            </div>
          ) : (
            <div className={`${styles.skBlock} ${styles.shimmer}`} />
          )}
        </div>
        <div className={styles.storyBody}>
          {loaded ? (
            <>
              <span className={styles.eyebrow}>长文 · 12 分钟</span>
              <h3 className={styles.storyTitle}>一碗汤的迁徙</h3>
              <p className={styles.storyText}>从临安的山坳到上海的灶披间，春笋和腊肉在一只砂锅里重新相遇。</p>
              <div className={styles.byline}>
                <span className={styles.avatarSmall}>林</span>
                <span>林晚 · 摄影 / 阿岚</span>
              </div>
            </>
          ) : (
            <div className={styles.skStack}>
              <div className={`${styles.skBlock} ${styles.skPill} ${styles.shimmer}`} style={{ width: '34%' }} />
              <div className={`${styles.skBlock} ${styles.skHeading} ${styles.shimmer}`} />
              <div className={`${styles.skBlock} ${styles.skLine} ${styles.shimmer}`} style={{ width: '92%' }} />
              <div className={`${styles.skBlock} ${styles.skLine} ${styles.shimmer}`} style={{ width: '74%' }} />
              <div className={styles.skPerson}>
                <div className={`${styles.skBlock} ${styles.skDot} ${styles.shimmer}`} />
                <div className={`${styles.skBlock} ${styles.skLine} ${styles.shimmer}`} style={{ width: '40%' }} />
              </div>
            </div>
          )}
        </div>
      </article>
      <div className={styles.rowBetween}>
        <span className={styles.note}>{loaded ? '已载入 1 篇 · 4.2 KB' : '正在取回正文 · 预计 1.2 秒'}</span>
        <button type="button" className={styles.action} onClick={() => setLoaded((v) => !v)}>
          {loaded ? '重新模拟' : '立即完成加载'}
        </button>
      </div>
    </Frame>
  );
}

function PulsePanel({ tone, seed }: { tone: string; seed: number }) {
  const [open, setOpen] = useState<boolean[]>([true, false, false]);
  const count = open.filter(Boolean).length;
  return (
    <Frame variant="pulse" tone={tone} seed={seed} caption="每一行都可以独立就位；点按某行，只替换那一行的内容。">
      <div className={styles.commentHead}>
        <span>读者留言</span>
        <span>{count} / 3 已就位</span>
      </div>
      <div className={styles.comments}>
        {COMMENTS.map((comment, index) => (
          <button
            key={comment.who}
            type="button"
            className={`${styles.comment} ${open[index] ? styles.commentOpen : styles.pulse}`}
            aria-expanded={open[index]}
            onClick={() => setOpen((prev) => prev.map((v, i) => (i === index ? !v : v)))}
          >
            {open[index] ? (
              <span className={styles.avatar}>{comment.who.slice(0, 1)}</span>
            ) : (
              <span className={`${styles.skBlock} ${styles.skDot}`} aria-hidden="true" />
            )}
            <span className={styles.commentBody}>
              {open[index] ? (
                <>
                  <span className={styles.commentMeta}>{comment.who} · {comment.when}</span>
                  <span className={styles.commentText}>{comment.text}</span>
                </>
              ) : (
                <>
                  <span className={`${styles.skBlock} ${styles.skLine}`} style={{ width: '38%' }} />
                  <span className={`${styles.skBlock} ${styles.skLine}`} style={{ width: '86%' }} />
                  <span className={`${styles.skBlock} ${styles.skLine}`} style={{ width: '58%' }} />
                </>
              )}
            </span>
            <span className={styles.commentState} aria-hidden="true">{open[index] ? '收起' : '展开'}</span>
          </button>
        ))}
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>评论按时间倒序，头像在加载时保持占位。</span>
        <button type="button" className={styles.action} onClick={() => setOpen([false, false, false])}>全部收起</button>
      </div>
    </Frame>
  );
}

function LayoutPanel({ tone, seed }: { tone: string; seed: number }) {
  const [roomy, setRoomy] = useState(false);
  const [batch, setBatch] = useState(0);
  const cards = Array.from({ length: 6 }, (_, i) => i);
  return (
    <Frame variant="layout" tone={tone} seed={seed} caption={roomy ? '舒展：首卡跨两列，标题和摘要获得更多呼吸。' : '紧凑：三列并置，适合快速扫过一批新刊。'}>
      <div className={styles.layoutBar}>
        <span className={styles.note}>第 {batch + 1} 批 · 6 个条目待载入</span>
        <div className={styles.segmented} role="group" aria-label="卡片密度">
          <button type="button" aria-pressed={!roomy} className={!roomy ? styles.segOn : styles.segBtn} onClick={() => setRoomy(false)}>紧凑</button>
          <button type="button" aria-pressed={roomy} className={roomy ? styles.segOn : styles.segBtn} onClick={() => setRoomy(true)}>舒展</button>
        </div>
      </div>
      <div className={styles.grid} data-roomy={roomy}>
        {cards.map((card) => (
          <div key={card} className={styles.cardSk} data-feature={roomy && card === 0}>
            <div className={`${styles.skBlock} ${styles.cardMedia}`} />
            <div className={styles.cardLines}>
              <div className={`${styles.skBlock} ${styles.skLine}`} style={{ width: `${72 + ((card * 13 + batch * 9) % 24)}%` }} />
              <div className={`${styles.skBlock} ${styles.skLine}`} style={{ width: `${48 + ((card * 17 + batch * 7) % 30)}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>切换密度不会丢失已载入的内容。</span>
        <button type="button" className={styles.action} onClick={() => setBatch((b) => b + 1)}>换一批占位</button>
      </div>
    </Frame>
  );
}

function TextPanel({ tone, seed }: { tone: string; seed: number }) {
  const [revealed, setRevealed] = useState(2);
  const total = LINES.length;
  return (
    <Frame variant="text" tone={tone} seed={seed} caption={revealed >= total ? '六行到齐，段落恢复为可读的连续文本。' : '每一行先占住宽度，段落就不会在加载时跳动。'}>
      <div className={styles.articleHead}>
        <span className={styles.eyebrow}>田野笔记 · 临安</span>
        <h3 className={styles.articleTitle}>灶台边的四十分钟</h3>
      </div>
      <div className={styles.lines} aria-live="polite">
        {LINES.map((line, index) => (
          <p key={line} className={styles.line} data-ready={index < revealed}>
            {index < revealed ? line : <span className={`${styles.skBlock} ${styles.skLine} ${styles.shimmer}`} style={{ width: WIDTHS[index % WIDTHS.length] }} />}
          </p>
        ))}
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>{Math.min(revealed, total)} / {total} 行 · 阅读位置锁定</span>
        <span className={styles.actions}>
          <button type="button" className={styles.action} disabled={revealed >= total} onClick={() => setRevealed((v) => Math.min(total, v + 1))}>逐行解析</button>
          <button type="button" className={styles.actionGhost} onClick={() => setRevealed(0)}>重新解析</button>
        </span>
      </div>
    </Frame>
  );
}

function MediaPanel({ tone, seed }: { tone: string; seed: number }) {
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [picked, setPicked] = useState(0);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
  const load = () => {
    if (loading) return;
    setLoading(true);
    setLoaded(false);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { setLoading(false); setLoaded(true); }, 1100);
  };
  const covers = [
    { label: '山泉与春笋', meta: '封面 01 · 林晚' },
    { label: '灶台与雨', meta: '封面 02 · 阿岚' },
    { label: '剥笋的手', meta: '封面 03 · 陈见山' },
  ];
  return (
    <Frame variant="media" tone={tone} seed={seed} caption={loaded ? '封面已载入，三张备选随时可换。' : '媒体位先锁住 16:9，避免正文被封面推走。'}>
      <div className={styles.mediaWrap}>
        <button type="button" className={styles.media} onClick={load} aria-label={loaded ? '重新载入封面' : '载入封面'}>
          {loaded ? (
            <span className={`${styles.art} ${styles['art' + picked]}`}>
              <span className={styles.artLabel}>{covers[picked].label}</span>
              <em>{covers[picked].meta}</em>
            </span>
          ) : (
            <span className={styles.mediaSkeleton}>
              <span className={`${styles.skBlock} ${styles.mediaBlock}`} />
              <span className={styles.mediaGlyph} aria-hidden="true">{loading ? '···' : '▶'}</span>
              <span className={styles.mediaHint}>{loading ? '正在取回封面…' : '点按载入封面'}</span>
            </span>
          )}
        </button>
        <div className={styles.filmstrip} role="group" aria-label="备选封面">
          {covers.map((cover, index) => (
            <button
              key={cover.label}
              type="button"
              className={styles.thumb}
              aria-pressed={picked === index}
              onClick={() => { setPicked(index); if (!loaded) load(); }}
            >
              <span className={`${styles.thumbArt} ${styles['art' + index]}`} aria-hidden="true" />
              <span>{cover.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>{loaded ? '尺寸 1600 × 900 · 216 KB' : loading ? '连接图床 · 已等待 1.1 秒' : '封面未载入 · 占位保持比例'}</span>
        <span className={styles.actions}>
          <button type="button" className={styles.action} onClick={load}>{loaded ? '重新载入' : '载入封面'}</button>
        </span>
      </div>
    </Frame>
  );
}

export default function Skeleton({ variant, tone, seed }: CraftedProps) {
  if (variant === 'pulse') return <PulsePanel tone={tone} seed={seed} />;
  if (variant === 'layout') return <LayoutPanel tone={tone} seed={seed} />;
  if (variant === 'text') return <TextPanel tone={tone} seed={seed} />;
  if (variant === 'media') return <MediaPanel tone={tone} seed={seed} />;
  return <ShimmerPanel tone={tone} seed={seed} />;
}
