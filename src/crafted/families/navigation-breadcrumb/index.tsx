import { useState } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const LEVELS = [
  { label: '首页', items: ['首页'] },
  { label: '设计库', items: ['设计库', '研究档案', '素材仓库'] },
  { label: '品牌重塑', items: ['品牌重塑', '春季发布会', '产品官网'] },
  { label: '视觉规范', items: ['视觉规范', '交互规范', '文案规范'] },
  { label: '标志使用', items: ['标志使用', '最小尺寸', '安全边距'] },
];

const DETAILS: Record<string, { desc: string; owner: string; updated: string }> = {
  首页: { desc: '山海文馆所有项目与文档的入口。从这里进入设计库，或直接搜索一份规范。', owner: '林砚', updated: '03.21' },
  设计库: { desc: '2024 年春季的视觉资产、研究档案与对外素材，按项目归档，保留每次修订的版本。', owner: '设计组', updated: '03.20' },
  品牌重塑: { desc: '从旧标识到新系统的整体迁移。包含品牌定位、视觉语言与全渠道落地三部分。', owner: '林砚', updated: '03.19' },
  视觉规范: { desc: '色彩、字体、网格与图形的共同约束。所有对外物料以本页为准，不再单独说明。', owner: '视觉组', updated: '03.18' },
  标志使用: { desc: '标志在不同尺寸、材质与背景下的正确用法。以下三条是评审时最常被退回的原因。', owner: '视觉组', updated: '03.17' },
  春季发布会: { desc: '4 月 18 日发布会的主视觉、空间导视与线上物料，按周跟进。', owner: '品牌组', updated: '03.15' },
  产品官网: { desc: '新版官网的信息架构、页面模板与组件库，当前处于视觉确认阶段。', owner: '产品组', updated: '03.14' },
  研究档案: { desc: '18 位用户的访谈记录与三家竞品的视觉观察，作为品牌重塑的判断依据。', owner: '研究组', updated: '03.10' },
  素材仓库: { desc: '摄影、插画与字体授权的统一入口，下载前请确认使用范围与期限。', owner: '资产组', updated: '03.09' },
  交互规范: { desc: '动效时长、焦点顺序与触控热区的约定，与视觉规范同步维护。', owner: '体验组', updated: '03.12' },
  文案规范: { desc: '语气、称呼与数字写法的统一约定。对外文案先过这一页，再进设计。', owner: '内容组', updated: '03.11' },
  最小尺寸: { desc: '印刷不小于 12mm，屏幕不小于 24px。低于此值请改用单色标志。', owner: '视觉组', updated: '03.16' },
  安全边距: { desc: '标志四周的留白不小于字高的二分之一，任何文字不得进入该区域。', owner: '视觉组', updated: '03.16' },
};

const RULES = [
  '四周留白不小于标志高度的二分之一，任何文字与图形不得进入。',
  '屏幕最小使用宽度 24px；印刷最小 12mm，低于此值改用单色版本。',
  '禁止拉伸、描边、加投影，或叠加在高对比的摄影底图上。',
];

const STEPS = [
  { title: '需求梳理', desc: '把三份门店访谈整理成机会点清单，确认这次重塑要解决的三个问题。', points: ['访谈记录 18 份', '机会点清单 v2'], status: '已完成', date: '03.02 — 03.06' },
  { title: '概念方向', desc: '从五个方向收敛到「水与纸」：以水纹的流动感和纸张的颗粒作为视觉基底。', points: ['方向板 5 版', '评审结论 1 份'], status: '已完成', date: '03.07 — 03.11' },
  { title: '视觉系统', desc: '标志、色彩与字体三件套进入细化。主色确定为群青，辅助色仅保留纸白与墨黑。', points: ['标志 3 版', '色彩系统 1 套'], status: '进行中', date: '03.12 — 03.24' },
  { title: '规范落地', desc: '把组件、网格与用法写进 32 页规范，并同步到设计库的每一次交付。', points: ['规范文档', '组件示例'], status: '未开始', date: '03.25 — 04.02' },
  { title: '交付发布', desc: '4 月 18 日随发布会同步上线，覆盖官网、门店与社交媒体的首轮物料。', points: ['发布清单', '渠道物料'], status: '未开始', date: '04.03 — 04.18' },
];

const initialPath = ['首页', '设计库', '品牌重塑', '视觉规范'];

export default function Breadcrumb({ variant, tone, reduced, seed }: CraftedProps) {
  const [path, setPath] = useState<string[]>(initialPath);
  const [menu, setMenu] = useState<number | null>(null);
  const [step, setStep] = useState(2);

  const current = path[path.length - 1];
  const detail = DETAILS[current] || { desc: '这一层的内容还在整理。', owner: '设计组', updated: '03.21' };
  const children = path.length < LEVELS.length ? LEVELS[path.length].items : [];
  const progress = ((path.length - 1) / (LEVELS.length - 1)) * 100;

  const goTo = (index: number) => {
    setMenu(null);
    if (index < path.length) {
      setPath(path.slice(0, index + 1));
      return;
    }
    const next = path.slice();
    for (let i = path.length; i <= index; i += 1) next.push(LEVELS[i].items[0]);
    setPath(next);
  };

  const pickSibling = (level: number, label: string) => {
    const next = LEVELS.slice(0, level).map((item) => item.items[0]);
    next.push(label);
    setPath(next);
    setMenu(null);
  };

  const openChild = (label: string) => {
    setPath([...path, label]);
  };

  return (
    <div className={styles.root} data-variant={variant} data-tone={tone} data-reduced={reduced ? 'true' : undefined}>
      <div className={styles.meta}>
        <span>导航 · 面包屑</span>
        <span>{String(seed).padStart(2, '0')} · 品牌重塑 / 视觉规范</span>
      </div>

      <div className={styles.shell}>
        <header className={styles.head}>
          <div>
            <p className={styles.eyebrow}>DOCUMENT / 设计规范</p>
            <h1>品牌重塑</h1>
          </div>
          <div className={styles.stamp}>
            <span>第 {variant === 'progress' ? step + 1 : path.length} 层</span>
            <span>{detail.owner} · {detail.updated}</span>
          </div>
        </header>

        {variant === 'slash' ? (
          <nav className={styles.navigator} aria-label="面包屑">
            <span className={styles.navLabel}>位置</span>
            <div className={styles.slashTrail}>
              {path.map((label, index) => (
                <span key={label + index} className={styles.slashCrumb}>
                  <button
                    type="button"
                    className={styles.crumb}
                    aria-current={index === path.length - 1 ? 'page' : undefined}
                    onClick={() => goTo(index)}
                  >
                    {label}
                  </button>
                  {index < path.length - 1 ? <span className={styles.slash} aria-hidden="true">/</span> : null}
                </span>
              ))}
            </div>
            <span className={styles.navCount}>{path.length} / 5</span>
          </nav>
        ) : null}

        {variant === 'chevron' ? (
          <div className={styles.chevronNav}>
            <nav className={styles.navigator} aria-label="面包屑">
              <span className={styles.navLabel}>位置</span>
              <div className={styles.chevronTrail}>
                {path.map((label, index) => (
                  <span key={label + index} className={styles.chevronCrumb}>
                    <button
                      type="button"
                      className={styles.crumb}
                      aria-current={index === path.length - 1 ? 'page' : undefined}
                      onClick={() => goTo(index)}
                    >
                      {label}
                    </button>
                    {LEVELS[index] ? (
                      <button
                        type="button"
                        className={styles.caret}
                        aria-label={label + ' 的同级页面'}
                        aria-expanded={menu === index}
                        onClick={() => setMenu(menu === index ? null : index)}
                      >
                        <span aria-hidden="true">⌄</span>
                      </button>
                    ) : null}
                    {index < path.length - 1 ? <span className={styles.chevron} aria-hidden="true">›</span> : null}
                  </span>
                ))}
              </div>
              <button type="button" className={styles.up} onClick={() => goTo(Math.max(0, path.length - 2))} disabled={path.length === 1}>
                上一级
              </button>
            </nav>
            {menu !== null ? (
              <div className={styles.siblingBar} role="group" aria-label="同级页面">
                <span className={styles.siblingLabel}>同级 · 第 {menu + 1} 层</span>
                {LEVELS[menu].items.map((label) => (
                  <button
                    key={label}
                    type="button"
                    className={styles.sibling}
                    data-active={path[menu] === label ? 'true' : undefined}
                    onClick={() => pickSibling(menu, label)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {variant === 'path' ? (
          <div className={styles.pathNav}>
            <div className={styles.route}>
              <span className={styles.routeLine} aria-hidden="true">
                <span style={{ width: progress + '%' }} />
              </span>
              {LEVELS.map((level, index) => {
                const reached = index < path.length;
                const active = index === path.length - 1;
                return (
                  <button
                    key={level.label}
                    type="button"
                    className={styles.node}
                    style={{ left: (index / (LEVELS.length - 1)) * 100 + '%' }}
                    data-reached={reached ? 'true' : undefined}
                    data-active={active ? 'true' : undefined}
                    aria-current={active ? 'step' : undefined}
                    onClick={() => goTo(index)}
                  >
                    <span className={styles.nodeDot} aria-hidden="true" />
                    <span className={styles.nodeIndex}>0{index + 1}</span>
                    <span className={styles.nodeLabel}>{level.items[0]}</span>
                  </button>
                );
              })}
            </div>
            <div className={styles.routeFoot}>
              <span>已走 {path.length} / {LEVELS.length} 站</span>
              <span>{progress.toFixed(0)}% · 点击站点回退或前进</span>
            </div>
          </div>
        ) : null}

        {variant === 'progress' ? (
          <div className={styles.progressNav}>
            <div className={styles.stepper} role="tablist" aria-label="项目阶段">
              {STEPS.map((item, index) => (
                <button
                  key={item.title}
                  type="button"
                  role="tab"
                  aria-selected={step === index}
                  className={styles.step}
                  data-state={index < step ? 'done' : index === step ? 'current' : 'next'}
                  onClick={() => setStep(index)}
                >
                  <span className={styles.stepNum}>{index < step ? '✓' : '0' + (index + 1)}</span>
                  <span className={styles.stepName}>{item.title}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {variant === 'map' ? (
          <div className={styles.mapNav}>
            {LEVELS.map((level, index) => (
              <div key={level.label} className={styles.mapRow}>
                <span className={styles.mapLevel}>0{index + 1}</span>
                <div className={styles.mapItems}>
                  {level.items.map((item) => {
                    const active = path[index] === item && index === path.length - 1;
                    const ancestor = path[index] === item && index < path.length - 1;
                    return (
                      <button
                        key={item}
                        type="button"
                        className={styles.mapItem}
                        data-active={active ? 'true' : undefined}
                        data-ancestor={ancestor ? 'true' : undefined}
                        onClick={() => setPath([...LEVELS.slice(0, index).map((entry) => entry.items[0]), item])}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {variant === 'progress' ? (
          <div className={styles.progressBody}>
            <div className={styles.progressSummary}>
              <p className={styles.eyebrow}>阶段进度</p>
              <strong>{Math.round(((step + 1) / STEPS.length) * 100)}<em>%</em></strong>
              <div className={styles.progressBar} aria-hidden="true">
                <span style={{ transform: 'scaleX(' + (step + 1) / STEPS.length + ')' }} />
              </div>
              <p className={styles.progressDates}>{STEPS[step].date}</p>
            </div>
            <div className={styles.progressDetail}>
              <span className={styles.status} data-state={step < 2 ? 'done' : step === 2 ? 'current' : 'next'}>
                {STEPS[step].status}
              </span>
              <h2>{STEPS[step].title}</h2>
              <p className={styles.desc}>{STEPS[step].desc}</p>
              <ul className={styles.points}>
                {STEPS[step].points.map((point) => (
                  <li key={point}><span aria-hidden="true">□</span>{point}</li>
                ))}
              </ul>
              <div className={styles.stepActions}>
                <button type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>← 上一阶段</button>
                <button type="button" onClick={() => setStep(Math.min(STEPS.length - 1, step + 1))} disabled={step === STEPS.length - 1}>下一阶段 →</button>
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.doc}>
            <div className={styles.docHead}>
              <div>
                <p className={styles.docKicker}>当前位置 · {path.join(' / ')}</p>
                <h2>{current}</h2>
              </div>
              <span className={styles.docMeta}>{detail.owner} · {detail.updated}</span>
            </div>
            <p className={styles.desc}>{detail.desc}</p>

            {children.length ? (
              <div className={styles.childBlock}>
                <p className={styles.childLabel}>下级 · {children.length} 项</p>
                <div className={styles.childGrid}>
                  {children.map((child, index) => (
                    <button key={child} type="button" className={styles.child} onClick={() => openChild(child)}>
                      <span className={styles.childIndex}>{String(index + 1).padStart(2, '0')}</span>
                      <span className={styles.childName}>{child}</span>
                      <span className={styles.childArrow} aria-hidden="true">↗</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className={styles.rules}>
                <p className={styles.childLabel}>使用要点 · 3 条</p>
                <ul>
                  {RULES.map((rule, index) => (
                    <li key={rule}>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
