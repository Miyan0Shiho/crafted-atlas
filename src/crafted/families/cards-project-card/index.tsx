import { useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import type { CraftedProps } from '../../types';
import { usePointer } from '../../hooks';
import styles from './index.module.css';
import projectArt from '../../../assets/showcase/project-river.webp';

type Project = {
  index: string;
  title: string;
  kind: string;
  place: string;
  year: string;
  lead: string;
  team: string;
  note: string;
  extra: string;
  tags: string[];
};

const PROJECTS: Project[] = [
  {
    index: '07',
    title: '苏州河岸线导视系统',
    kind: '空间导视',
    place: '上海',
    year: '2024',
    lead: '沈迟',
    team: '6 人 · 14 个月',
    note: '为苏州河沿岸 4.2 公里步道重做导视。以水位刻度为原型，把方向、距离与潮汐信息压进一块 120mm 的搪瓷牌；字体随距离收缩，越远越粗。',
    extra: '牌面背面刻维护编号，所有图形只用两种字重：远看是块面，近看才是字。',
    tags: ['导视', '环境图形', '搪瓷'],
  },
  {
    index: '08',
    title: '天台农场视觉档案',
    kind: '品牌视觉',
    place: '上海',
    year: '2023',
    lead: '罗雨',
    team: '4 人 · 7 个月',
    note: '为一座 600 平方米的屋顶农场建立视觉档案：作物、节气与采收被编成一套可翻阅的卡片，颜色只取自当季叶片。',
    extra: '档案盒沿用农场的旧木箱尺寸，标签可手写替换。',
    tags: ['品牌', '档案', '植物'],
  },
  {
    index: '09',
    title: '山径步道解说牌',
    kind: '环境图形',
    place: '杭州',
    year: '2024',
    lead: '陈默',
    team: '5 人 · 9 个月',
    note: '沿 9 公里山径布置 18 块解说牌。每块只回答一个具体问题：这块石头从哪来、这片林子几年没被砍过。',
    extra: '牌体用当地毛竹压制，雨季会轻微变色，说明书里保留了这份变化。',
    tags: ['解说', '地形', '木材'],
  },
  {
    index: '10',
    title: '旧码头声音地图',
    kind: '交互装置',
    place: '重庆',
    year: '2022',
    lead: '苏禾',
    team: '3 人 · 5 个月',
    note: '在废弃码头埋下 12 个听点，潮汐、缆绳与脚步被录成一张可走动的地图；靠近才听得见，离开就消失。',
    extra: '设备不联网，全部声音存放在现场的一块固态硬盘里。',
    tags: ['声音', '装置', '地图'],
  },
  {
    index: '11',
    title: '城区骑行手册',
    kind: '编辑设计',
    place: '北京',
    year: '2025',
    lead: '林清和',
    team: '2 人 · 4 个月',
    note: '一本能放进后袋的骑行手册。路线被折成 12 张连续跨页，坡度用纸的厚度表达，翻页就是爬坡。',
    extra: '首印 3000 册，用 70g 轻涂纸，雨天也能翻。',
    tags: ['编辑', '骑行', '手册'],
  },
];

const HINTS: Record<string, string> = {
  image: '封面先说话，摘要留在下面等一次点击。',
  split: '拖动中缝，在档案与图版之间分配注意力。',
  hover: '指针停留或键盘聚焦时，下一步动作才浮出来。',
  stack: '一次翻一张，厚度告诉你还剩多少。',
  editorial: '没有封面，标题与脚注承担全部重量。',
};

function Shell({ variant, children, hint }: { variant: string; children: ReactNode; hint: string }) {
  return (
    <div className={styles.root} data-variant={variant} style={{ '--cover': 'url(' + projectArt + ')' } as CSSProperties}>
      <header className={styles.meta}>
        <span>PROJECTS / 2024—2025</span>
        <span>07 / 12</span>
      </header>
      {children}
      <div className={styles.footer}>
        <p className={styles.hint}>{hint}</p>
        <div className={styles.rule} aria-hidden="true" />
      </div>
    </div>
  );
}

export default function ProjectCard({ variant, reduced }: CraftedProps) {
  const [open, setOpen] = useState(false);
  const [deckIndex, setDeckIndex] = useState(0);
  const [split, setSplit] = useState(46);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const dragging = useRef(false);
  const { ref: tiltRef, pointer } = usePointer<HTMLDivElement>();
  const project = PROJECTS[0];
  const deckProject = PROJECTS[deckIndex];

  const setSplitAt = (clientX: number) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.min(74, Math.max(30, ratio)));
  };

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    setSplitAt(event.clientX);
  };
  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragging.current) setSplitAt(event.clientX);
  };
  const endDrag = () => {
    dragging.current = false;
  };
  const onDividerKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setSplit((value) => Math.max(30, value - 4));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setSplit((value) => Math.min(74, value + 4));
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      setSplit(event.key === 'Home' ? 30 : 74);
    }
  };

  const nextDeck = () => setDeckIndex((value) => (value + 1) % PROJECTS.length);
  const prevDeck = () => setDeckIndex((value) => (value - 1 + PROJECTS.length) % PROJECTS.length);

  const tiltStyle =
    variant === 'hover' && !reduced && pointer.active
      ? ({
          transform: `perspective(760px) rotateX(${(0.5 - pointer.y) * 3.6}deg) rotateY(${(pointer.x - 0.5) * 5}deg)`,
        } as CSSProperties)
      : undefined;

  const imageView = (
    <article className={styles.imageCard}>
      <div className={styles.imageCover} data-cover="0">
        <span className={styles.coverIndex}>07</span>
        <span className={styles.coverYear}>2024</span>
        <div className={styles.imageTitle}>
          <h2>{project.title}</h2>
          <p>{project.kind} · {project.place}</p>
        </div>
      </div>
      <div className={styles.imageBody}>
        <div className={styles.tagRow}>
          {project.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <button type="button" className={styles.textBtn} onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? '收起摘要' : '展开摘要'} <span aria-hidden="true">{open ? '−' : '+'}</span>
        </button>
      </div>
      <div className={`${styles.collapse} ${open ? styles.collapseOpen : ''}`}>
        <div className={styles.collapseInner}>
          <p>{project.note}</p>
          <div className={styles.byline}>
            <span>主持 {project.lead}</span>
            <span>{project.team}</span>
          </div>
        </div>
      </div>
    </article>
  );

  const splitView = (
    <div
      className={styles.splitCard}
      ref={cardRef}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={endDrag}
    >
      <div className={styles.splitPane} style={{ width: `${split}%` }}>
        <span className={styles.kicker}>档案 · 07</span>
        <h2 className={styles.splitTitle}>{project.title}</h2>
        <p className={styles.splitNote}>{project.note}</p>
        <dl className={styles.splitMeta}>
          <div><dt>年份</dt><dd>{project.year}</dd></div>
          <div><dt>类型</dt><dd>{project.kind}</dd></div>
          <div><dt>地点</dt><dd>{project.place}</dd></div>
        </dl>
      </div>
      <div className={styles.splitCover} data-cover="1">
        <span className={styles.splitPlate}>图版 07</span>
        <span className={styles.splitScale}>4.2 KM / 18 块牌</span>
      </div>
      <div
        className={styles.divider}
        role="separator"
        aria-label="调整档案与图版的比例"
        aria-orientation="vertical"
        aria-valuemin={30}
        aria-valuemax={74}
        aria-valuenow={Math.round(split)}
        tabIndex={0}
        style={{ left: `${split}%` }}
        onPointerDown={startDrag}
        onKeyDown={onDividerKey}
      >
        <span className={styles.dividerGrip} aria-hidden="true" />
      </div>
    </div>
  );

  const hoverView = (
    <div className={styles.tiltWrap} ref={tiltRef} style={tiltStyle}>
      <button
        type="button"
        className={styles.hoverCard}
        data-open={open}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className={styles.hoverTop}>
          <span>项目 07</span>
          <span>2024—2025</span>
        </span>
        <span className={styles.hoverMain}>
          <span className={styles.hoverTitle}>{project.title}</span>
          <span className={styles.hoverThumb} data-cover="2" aria-hidden="true" />
        </span>
        <span className={styles.hoverBase}>
          <span className={styles.hoverTags}>{project.tags.join(' / ')}</span>
          <span className={styles.hoverAction}>查看档案 <i aria-hidden="true">↗</i></span>
        </span>
        <span className={styles.hoverReveal}>
          <span className={styles.hoverNote}>{project.note}</span>
          <span className={styles.hoverByline}>{project.lead} · {project.team}</span>
        </span>
      </button>
    </div>
  );

  const stackView = (
    <div className={styles.deckArea}>
      <div className={styles.deck}>
        {PROJECTS.map((item, index) => {
          const depth = (index - deckIndex + PROJECTS.length) % PROJECTS.length;
          if (depth > 2) return null;
          return (
            <div
              key={item.index}
              className={styles.deckCard}
              data-cover={index}
              style={{ '--d': depth } as CSSProperties}
              aria-hidden={depth !== 0}
            >
              <div className={styles.deckTop}>
                <span>{item.index}</span>
                <span>{item.year}</span>
              </div>
              <div className={styles.deckText}>
                <strong>{item.title}</strong>
                <em>{item.kind} · {item.place}</em>
              </div>
              {depth === 0 ? (
                <button type="button" className={styles.deckHit} onClick={nextDeck} aria-label="翻到下一张项目卡" />
              ) : null}
            </div>
          );
        })}
      </div>
      <div className={styles.deckFoot}>
        <div className={styles.deckCounter}>
          <span>{String(deckIndex + 1).padStart(2, '0')}</span>
          <i>/</i>
          <span>05</span>
          <em>{deckProject.kind}</em>
        </div>
        <div className={styles.deckBtns}>
          <button type="button" onClick={prevDeck} aria-label="上一张项目卡">←</button>
          <button type="button" onClick={nextDeck} aria-label="下一张项目卡">→</button>
        </div>
      </div>
    </div>
  );

  const editorialView = (
    <article className={styles.editorial}>
      <div className={styles.edRail}>
        <span className={styles.edIndex}>07</span>
        <span className={styles.edLabel}>项目档案</span>
        <span className={styles.edYear}>2024</span>
      </div>
      <div className={styles.edBody}>
        <span className={styles.kicker}>空间导视 · 上海 · 4.2 KM</span>
        <h2 className={styles.edTitle}>{project.title}</h2>
        <p className={styles.edLead}>把一条河的潮汐，变成一块牌子上的刻度。</p>
        <div className={`${styles.edMore} ${open ? styles.edOpen : ''}`}>
          <div className={styles.edMoreInner}>
            <p>{project.note}</p>
            <p>{project.extra}</p>
          </div>
        </div>
        <button type="button" className={styles.textBtn} onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? '收起全文' : '阅读全文'} <span aria-hidden="true">{open ? '−' : '→'}</span>
        </button>
        <dl className={styles.edFoot}>
          <div><dt>委托</dt><dd>上海城市更新中心</dd></div>
          <div><dt>主持</dt><dd>{project.lead}</dd></div>
          <div><dt>周期</dt><dd>14 个月</dd></div>
        </dl>
      </div>
    </article>
  );

  return (
    <Shell variant={variant} hint={HINTS[variant] || HINTS.image}>
      {variant === 'split' ? splitView : variant === 'hover' ? hoverView : variant === 'stack' ? stackView : variant === 'editorial' ? editorialView : imageView}
    </Shell>
  );
}