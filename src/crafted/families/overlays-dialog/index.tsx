import { useEffect, useRef, useState } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const RAIL = ['第一章 · 山口', '第二章 · 风蚀', '第三章 · 雪线', '第四章 · 回声'];
const VERSIONS = [
  { v: 'v12', by: '沈砚', at: '今天 14:20', note: '收紧第三段的节奏' },
  { v: 'v10', by: '林岸', at: '昨天 22:05', note: '补入雪崩观测数据' },
  { v: 'v07', by: '陈默', at: '11 月 18 日', note: '调整章节顺序' },
  { v: 'v03', by: '沈砚', at: '11 月 09 日', note: '初稿' },
];
const REVIEWERS = [
  { name: '陈默', role: '责任编辑' },
  { name: '周唯', role: '摄影师' },
  { name: '林岸', role: '事实核查' },
];

const HINT: Record<string, string> = {
  center: '居中的对话框用一层薄幕压暗编辑现场，Esc 和遮罩都能退出。',
  sheet: '面板从底部推入，抓手可以下拉关闭，适合单手操作。',
  drawer: '抽屉从右侧滑出，左侧上下文不丢，选好版本再确认。',
  fullscreen: '全屏接管把一次决定放到最大，用三项检查换一次发布。',
  inline: '内联确认不离开文档，展开时把下方的正文推开。',
};

export default function Dialog({ variant, tone, reduced, seed }: CraftedProps) {
  const [open, setOpen] = useState(true);
  const [phase, setPhase] = useState<'ask' | 'done'>('ask');
  const [reviewer, setReviewer] = useState('陈默');
  const [version, setVersion] = useState('v10');
  const [drag, setDrag] = useState(0);
  const dragStart = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const trigger =
    variant === 'sheet' ? '交给审阅人'
    : variant === 'drawer' ? '版本记录'
    : variant === 'fullscreen' ? '发布这一期'
    : '删除这份校样';

  const openOverlay = () => {
    setPhase('ask');
    setOpen(true);
  };

  return (
    <div className={styles.root} data-variant={variant} data-tone={tone} data-reduced={reduced || undefined}>
      <div className={styles.meta}>
        <span>OVERLAY / 对话框 · 03</span>
        <span className={styles.counter}>{String(seed).padStart(2, '0')} · {tone}</span>
      </div>

      <div className={styles.scene}>
        <div className={styles.app}>
          <div className={styles.bar}>
            <span className={styles.dots} aria-hidden="true"><i /><i /><i /></span>
            <span className={styles.doc}>北坡文稿 · 第三章 雪线</span>
            <span className={styles.save}><i aria-hidden="true" />已保存</span>
          </div>
          <div className={styles.body}>
            <aside className={styles.rail} aria-label="章节目录">
              <span className={styles.railTitle}>目录</span>
              {RAIL.map((item, index) => (
                <span key={item} className={index === 2 ? styles.railOn : styles.railItem}>{item}</span>
              ))}
              <span className={styles.railFoot}>共 12,480 字</span>
            </aside>
            <div className={styles.page}>
              <div className={styles.pageHead}>
                <span className={styles.pageNo}>03</span>
                <span className={styles.pageTitle}>雪线以上</span>
                <span className={styles.badge}>校样</span>
              </div>
              <p className={styles.para}>
                雪线以上的风把声音削薄。她把测距仪抵在岩壁上，听见金属在低温里收缩的细响。
                父亲留下的那本笔记说，这个季节不该有人上山。
              </p>
              <p className={styles.paraDim}>
                午后三点，云从北坡翻过来，像一床被慢慢拉平的被子。
              </p>

              {variant === 'inline' ? (
                <div className={styles.inlineWrap}>
                  <button type="button" className={styles.inlineRow} onClick={() => setOpen((v) => !v)} aria-expanded={open}>
                    <span className={styles.inlineIcon} aria-hidden="true">!</span>
                    <span className={styles.inlineLabel}>删除这份校样</span>
                    <span className={styles.inlineHint}>{open ? '收起' : '展开确认'}</span>
                  </button>
                  {open ? (
                    <div className={styles.inlinePanel}>
                      <p>删除后，4 条批注会一并离开，30 天内可以在回收站找回。</p>
                      <div className={styles.row}>
                        <button type="button" className={styles.ghost} onClick={() => setOpen(false)}>暂不删除</button>
                        <button type="button" className={styles.solid} onClick={() => { setPhase('done'); setOpen(false); }}>确认删除</button>
                      </div>
                    </div>
                  ) : null}
                  {phase === 'done' ? <p className={styles.inlineDone}>校样已移入回收站 · 30 天内可恢复</p> : null}
                </div>
              ) : (
                <div className={styles.pageActions}>
                  <button type="button" className={styles.textBtn} onClick={openOverlay}>{trigger}</button>
                  <span className={styles.pageMeta}>1,284 字 · 4 条批注</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {variant === 'center' && open ? (
          <>
            <button type="button" className={styles.scrim} aria-label="关闭对话框" onClick={() => setOpen(false)} />
            <div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="dialog-title">
              <span className={styles.kicker}>{phase === 'ask' ? '不可逆操作 · 需要确认' : '操作完成'}</span>
              <h3 id="dialog-title" className={styles.title}>{phase === 'ask' ? '删除这份校样？' : '已移入回收站'}</h3>
              <p className={styles.copy}>
                {phase === 'ask'
                  ? '《第三章 · 雪线》的 4 条批注会一并移除，30 天内可以在回收站恢复。'
                  : '校样与 4 条批注已经收进回收站，30 天内可以恢复。'}
              </p>
              <div className={styles.row}>
                {phase === 'ask' ? (
                  <>
                    <button type="button" className={styles.ghost} onClick={() => setOpen(false)}>保留校样</button>
                    <button type="button" className={styles.solid} onClick={() => setPhase('done')}>移入回收站</button>
                  </>
                ) : (
                  <>
                    <button type="button" className={styles.ghost} onClick={() => setPhase('ask')}>撤销</button>
                    <button type="button" className={styles.solid} onClick={() => setOpen(false)}>知道了</button>
                  </>
                )}
              </div>
              <span className={styles.foot}>Esc 关闭 · 焦点留在对话框内</span>
            </div>
          </>
        ) : null}

        {variant === 'sheet' && open ? (
          <>
            <button type="button" className={styles.scrimSoft} aria-label="收起面板" onClick={() => setOpen(false)} />
            <section
              className={styles.sheet}
              role="dialog"
              aria-modal="true"
              aria-label="发送校样给审阅人"
              style={drag ? { transform: `translateY(${drag}px)` } : undefined}
            >
              <button
                type="button"
                className={styles.handle}
                aria-label="下拉或点击关闭面板"
                onClick={() => { if (drag < 8) setOpen(false); }}
                onPointerDown={(event) => {
                  dragStart.current = event.clientY;
                  event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerMove={(event) => {
                  if (dragStart.current === null) return;
                  setDrag(Math.max(0, event.clientY - dragStart.current));
                }}
                onPointerUp={() => {
                  if (dragStart.current === null) return;
                  dragStart.current = null;
                  if (drag > 70) setOpen(false);
                  setDrag(0);
                }}
              >
                <i aria-hidden="true" />
              </button>
              <div className={styles.sheetHead}>
                <div>
                  <span className={styles.kicker}>发送校样</span>
                  <h3 className={styles.sheetTitle}>把这一稿交给谁？</h3>
                </div>
                <span className={styles.count}>4 条批注随稿附上</span>
              </div>
              <div className={styles.choices} role="group" aria-label="选择审阅人">
                {REVIEWERS.map((person) => (
                  <button
                    key={person.name}
                    type="button"
                    className={reviewer === person.name ? styles.choiceOn : styles.choice}
                    aria-pressed={reviewer === person.name}
                    onClick={() => setReviewer(person.name)}
                  >
                    <b>{person.name}</b>
                    <span>{person.role}</span>
                  </button>
                ))}
              </div>
              <label className={styles.field}>
                <span>附言</span>
                <input defaultValue="重点看第三段的海拔数据，谢谢。" aria-label="附言" />
              </label>
              <div className={styles.sheetFoot}>
                <span className={styles.sheetNote}>发送后对方会收到站内信与邮件。</span>
                <button type="button" className={styles.solid} onClick={() => setOpen(false)}>
                  发送给{reviewer}
                </button>
              </div>
            </section>
          </>
        ) : null}

        {variant === 'drawer' && open ? (
          <>
            <button type="button" className={styles.scrimSoft} aria-label="关闭版本记录" onClick={() => setOpen(false)} />
            <aside className={styles.drawer} role="dialog" aria-modal="true" aria-label="版本记录">
              <div className={styles.drawerHead}>
                <span className={styles.kicker}>版本记录 · 12 个快照</span>
                <button type="button" className={styles.close} onClick={() => setOpen(false)} aria-label="关闭版本记录">×</button>
              </div>
              <h3 className={styles.drawerTitle}>回到 {version}</h3>
              <p className={styles.drawerCopy}>选择要恢复的版本。当前 v12 会保留为副本，不会丢失。</p>
              <div className={styles.versions}>
                {VERSIONS.map((item) => (
                  <button
                    key={item.v}
                    type="button"
                    className={version === item.v ? styles.verOn : styles.ver}
                    aria-pressed={version === item.v}
                    onClick={() => setVersion(item.v)}
                  >
                    <span className={styles.verDot} aria-hidden="true" />
                    <span className={styles.verBody}>
                      <b>{item.v} · {item.by}</b>
                      <em>{item.note}</em>
                    </span>
                    <span className={styles.verAt}>{item.at}</span>
                  </button>
                ))}
              </div>
              <div className={styles.drawerFoot}>
                <button type="button" className={styles.solid} onClick={() => setOpen(false)}>恢复 {version} 为副本</button>
                <button type="button" className={styles.ghost} onClick={() => setOpen(false)}>取消</button>
              </div>
            </aside>
          </>
        ) : null}

        {variant === 'fullscreen' && open ? (
          <section className={styles.full} role="dialog" aria-modal="true" aria-label="发布这一期">
            <div className={styles.fullTop}>
              <span className={styles.kicker}>发布前检查 · 03 / 03</span>
              <button type="button" className={styles.closeLight} onClick={() => setOpen(false)}>退出 · Esc</button>
            </div>
            <div className={styles.fullBody}>
              <span className={styles.fullNo} aria-hidden="true">03</span>
              <div className={styles.fullText}>
                <h3>雪线以上，<br />可以发布了吗？</h3>
                <p>
                  三项检查已完成。发布后，42 位订阅者会收到本期更新；
                  十分钟内可以撤回。
                </p>
                <ul className={styles.steps}>
                  <li><b>01</b>错字校对<em>已完成</em></li>
                  <li><b>02</b>图片版权<em>已完成</em></li>
                  <li><b>03</b>移动端预览<em>已完成</em></li>
                </ul>
              </div>
            </div>
            <div className={styles.fullFoot}>
              <span>最后保存于 14:20 · 沈砚</span>
              <div className={styles.row}>
                <button type="button" className={styles.ghost} onClick={() => setOpen(false)}>再检查一遍</button>
                <button type="button" className={styles.solid} onClick={() => setOpen(false)}>发布这一期</button>
              </div>
            </div>
          </section>
        ) : null}
      </div>

      <p className={styles.hint}>{open ? HINT[variant] : '对话框已关闭。点击稿纸下方的操作可以再次打开。'}</p>
      <div className={styles.rule} aria-hidden="true" />
    </div>
  );
}
