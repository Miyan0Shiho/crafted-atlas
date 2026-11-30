import { useState } from 'react';
import type { ReactNode } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const TITLES: Record<string, string[]> = {
  cards: ['四件小事，', '撑起一间工作室。'],
  list: ['把能力排成', '一条可读的线。'],
  bento: ['重要的能力，', '占更大的面积。'],
  steps: ['从接入到复盘，', '只有四步。'],
  compare: ['有没有它，', '差别写在同一页。'],
};
const LEADS: Record<string, string> = {
  cards: '不承诺万能。只把知识库里最容易丢失的四件事，做成可以每天用的动作。',
  list: '每一项能力都有入口、有状态、有下一步。扫读一遍，就知道从哪里开始。',
  bento: '面积就是优先级。被最常使用的材料整理能力，占据最大的那一块。',
  steps: '新团队从导入第一份文档，到完成第一次周复盘，通常需要十四天。',
  compare: '左边是现在的做法，右边是换一种工具之后。点任意一行，看它们如何对应。',
};
const FEATURES = [
  { no: '01', title: '收拢散落的材料', line: '文档、截图、语音，按项目自动归位。', detail: '支持 14 种文件格式，拖进来就完成解析。重复文件自动合并，原文件仍然留在原处。', shape: 'stack' },
  { no: '02', title: '看见意见的分歧', line: '每条批注保留上下文与修改理由。', detail: '批注直接落在段落旁，谁提出的、哪一版解决的，都能回看。分歧不再沉到聊天记录里。', shape: 'split' },
  { no: '03', title: '把决定写下来', line: '结论回到项目首页，三天内能读懂。', detail: '每次讨论结束，系统只追问一个问题：我们决定了什么。答案会进入项目的时间线。', shape: 'dot' },
  { no: '04', title: '让复盘自然发生', line: '每周自动生成一页进展与遗留问题。', detail: '不需要另开一次会。周一早上，你会收到一页纸：做完了什么、卡在哪里、下周只做哪三件。', shape: 'line' },
];
const STEPS = [
  { key: '接入', title: '把材料倒进来', body: '拖入现有文档或连接网盘。解析在本地完成，敏感内容不出团队。', meta: '约 10 分钟' },
  { key: '归类', title: '让项目自己成形', body: '按人物、地点和主题自动建立目录。你只需要删掉不对的那几条。', meta: '第 1—3 天' },
  { key: '协作', title: '在同一页上讨论', body: '批注、结论和版本并排出现。新成员从项目首页开始读，而不是翻群聊。', meta: '第 4—10 天' },
  { key: '复盘', title: '留下一页纸', body: '每周五自动生成进展页。团队只讨论真正需要决定的事。', meta: '第 14 天起' },
];
const PAIRS = [
  { pain: '材料散在六个网盘和三个群聊里', gain: '一个项目一页，所有材料有唯一入口' },
  { pain: '改到第五版，已经说不清为什么改', gain: '每次修改保留理由与提出者' },
  { pain: '会议结束，决定留在某个人的记忆里', gain: '结论自动回到项目首页与时间线' },
  { pain: '复盘变成追责，最后没人愿意说话', gain: '每周一页纸，只谈进展与下一步' },
];

function Head({ variant }: { variant: string }) {
  return (
    <header className={styles.head}>
      <div className={styles.eyebrow}><span>能力 / {variant === 'bento' ? '04' : '03'}</span><span>团队知识库 · 山径</span></div>
      <div className={styles.headRow}>
        <h1 className={styles.title}>
          {(TITLES[variant] || TITLES.cards).map((line, index) => (
            <span key={line}>{line}{index === 0 ? <br /> : null}</span>
          ))}
        </h1>
        <p className={styles.lead}>{LEADS[variant] || LEADS.cards}</p>
      </div>
    </header>
  );
}

function Footer({ note }: { note: ReactNode }) {
  return <footer className={styles.foot}><span>{note}</span><span>— 能力清单 / 2026</span></footer>;
}

function Cards() {
  const [open, setOpen] = useState(0);
  return (
    <main className={styles.main}>
      <Head variant="cards" />
      <div className={styles.cardGrid}>
        {FEATURES.map((item, index) => (
          <button
            key={item.no}
            type="button"
            className={[styles.card, open === index ? styles.cardOpen : ''].join(' ')}
            aria-expanded={open === index}
            onClick={() => setOpen(open === index ? -1 : index)}
          >
            <span className={styles.cardTop}>
              <span className={styles.cardNo}>{item.no}</span>
              <span className={styles.cardArt} data-shape={item.shape} aria-hidden="true"><i /><i /><i /></span>
            </span>
            <span className={styles.cardTitle}>{item.title}</span>
            <span className={styles.cardLine}>{item.line}</span>
            <span className={styles.cardDetail}><span>{item.detail}</span></span>
            <span className={styles.cardMore}>{open === index ? '收起 ↑' : '展开 ↓'}</span>
          </button>
        ))}
      </div>
      <Footer note="所有能力都可单独关闭，也可以只留下项目首页。" />
    </main>
  );
}

function List() {
  const [open, setOpen] = useState(0);
  return (
    <main className={styles.main}>
      <Head variant="list" />
      <div className={styles.listWrap}>
        <aside className={styles.listAside}>
          <span>CAPABILITIES</span>
          <strong>能力目录</strong>
          <span className={styles.listCount}>04 / 04</span>
        </aside>
        <div className={styles.list} role="list">
          {FEATURES.map((item, index) => (
            <button
              key={item.no}
              type="button"
              role="listitem"
              className={[styles.row, open === index ? styles.rowOpen : ''].join(' ')}
              aria-expanded={open === index}
              onClick={() => setOpen(open === index ? -1 : index)}
            >
              <span className={styles.rowNo}>{item.no}</span>
              <span className={styles.rowMain}>
                <span className={styles.rowTitle}>{item.title}</span>
                <span className={styles.rowLine}>{item.line}</span>
                <span className={styles.rowDetail}><span>{item.detail}</span></span>
              </span>
              <span className={styles.rowMark} aria-hidden="true">{open === index ? '−' : '+'}</span>
            </button>
          ))}
        </div>
      </div>
      <Footer note="按一次 Tab，就能逐条展开；再次按下回车收起。" />
    </main>
  );
}

function Bento() {
  const [active, setActive] = useState(0);
  return (
    <main className={styles.main}>
      <Head variant="bento" />
      <div className={styles.bento}>
        {FEATURES.map((item, index) => (
          <button
            key={item.no}
            type="button"
            className={[styles.bentoCell, active === index ? styles.bentoActive : ''].join(' ')}
            aria-pressed={active === index}
            onClick={() => setActive(index)}
          >
            <span className={styles.bentoNo}>{item.no} / 04</span>
            <span className={styles.bentoTitle}>{item.title}</span>
            <span className={styles.bentoLine}>{active === index ? item.detail : item.line}</span>
            <span className={styles.bentoArt} data-shape={item.shape} aria-hidden="true"><i /><i /><i /><i /></span>
          </button>
        ))}
        <div className={styles.bentoStat}>
          <span className={styles.bentoNo}>数据 / 2025</span>
          <strong>96%</strong>
          <span>的团队在两周内形成固定入口，第三周开始主动维护目录。</span>
        </div>
      </div>
      <Footer note="点任意一块，把它放大。面积跟着注意力走。" />
    </main>
  );
}

function Steps() {
  const [step, setStep] = useState(0);
  const move = (next: number) => setStep(Math.min(STEPS.length - 1, Math.max(0, next)));
  return (
    <main className={styles.main}>
      <Head variant="steps" />
      <div className={styles.stepper} role="tablist" aria-label="接入流程">
        {STEPS.map((item, index) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={step === index}
            className={[styles.stepBtn, step === index ? styles.stepOn : '', index < step ? styles.stepPast : ''].join(' ')}
            onClick={() => setStep(index)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight') { event.preventDefault(); move(step + 1); }
              if (event.key === 'ArrowLeft') { event.preventDefault(); move(step - 1); }
            }}
          >
            <span className={styles.stepNo}>0{index + 1}</span>
            <span className={styles.stepKey}>{item.key}</span>
          </button>
        ))}
        <span className={styles.stepTrack} aria-hidden="true"><i style={{ width: ((step + 1) / STEPS.length) * 100 + '%' }} /></span>
      </div>
      <div className={styles.stepPanel} role="tabpanel" key={step}>
        <div>
          <span className={styles.stepMeta}>{STEPS[step].meta}</span>
          <h2>{STEPS[step].title}</h2>
          <p>{STEPS[step].body}</p>
        </div>
        <div className={styles.stepSide}>
          <span>当前进度</span>
          <strong>{step + 1} / {STEPS.length}</strong>
          <div className={styles.stepActions}>
            <button type="button" className={styles.smallBtn} onClick={() => move(step - 1)} disabled={step === 0}>上一步</button>
            <button type="button" className={styles.smallBtn} onClick={() => move(step + 1)} disabled={step === STEPS.length - 1}>下一步</button>
          </div>
        </div>
      </div>
      <Footer note="流程可以跳过，也可以在任何一步停下来。" />
    </main>
  );
}

function Compare() {
  const [focus, setFocus] = useState(0);
  return (
    <main className={styles.main}>
      <Head variant="compare" />
      <div className={styles.compareHead}>
        <span>没有山径</span><span aria-hidden="true">→</span><span>有了山径</span>
      </div>
      <div className={styles.compare}>
        {PAIRS.map((pair, index) => (
          <div key={pair.pain} className={styles.pairWrap} data-on={focus === index}>
            <button
              type="button"
              className={[styles.pain, focus === index ? styles.pairOn : ''].join(' ')}
              aria-pressed={focus === index}
              onClick={() => setFocus(index)}
            >
              <span className={styles.painNo}>0{index + 1}</span>{pair.pain}
            </button>
            <span className={styles.pairArrow} aria-hidden="true">→</span>
            <button
              type="button"
              className={[styles.gain, focus === index ? styles.pairOn : ''].join(' ')}
              aria-pressed={focus === index}
              onClick={() => setFocus(index)}
            >
              <span className={styles.gainTick} aria-hidden="true">✓</span>{pair.gain}
            </button>
          </div>
        ))}
      </div>
      <Footer note="点一行，左右同时亮起。差别不需要被夸大。" />
    </main>
  );
}

export default function FeatureGrid({ variant, tone, reduced, seed }: CraftedProps) {
  const body = variant === 'list' ? <List /> : variant === 'bento' ? <Bento /> : variant === 'steps' ? <Steps /> : variant === 'compare' ? <Compare /> : <Cards />;
  return (
    <div className={styles.wrap} data-tone={tone} data-seed={seed} data-reduced={reduced ? 'true' : 'false'}>
      {body}
    </div>
  );
}
