import { useEffect, useState } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const STEPS = [
  { title: '解析问题', detail: '拆成留存、渠道、话术三块，去掉重复项。', time: '0.4s' },
  { title: '检索资料', detail: '命中 12 条记录，按日期留下 4 条。', time: '2.1s' },
  { title: '计算留存斜率', detail: '按注册日分组，剔除退订与内部账号。', time: '3.2s' },
  { title: '组织结论', detail: '压成三条短句，附两处引用。', time: '0.7s' },
];

const OUTPUT = [
  '留存下滑集中在注册后第三天。',
  '渠道质量与上季度持平（±0.3%）。',
  '首屏「立即购买」使 41% 的新用户退出。',
];

const DIFF = [
  { type: 'ctx', no: 12, text: '  const steps = [' },
  { type: 'del', no: 13, text: '    "立即购买",' },
  { type: 'add', no: 13, text: '    "先看一遍示例",' },
  { type: 'add', no: 14, text: '    "再决定要不要开通",' },
  { type: 'ctx', no: 15, text: '  ];' },
  { type: 'del', no: 18, text: '    <p>现在开通，立省 30%。</p>' },
  { type: 'add', no: 18, text: '    <p>先试用 14 天，随时可以停。</p>' },
  { type: 'add', no: 19, text: '    <p>不需要绑定银行卡。</p>' },
  { type: 'ctx', no: 21, text: '  </section>' },
];

const HINTS: Record<string, string> = {
  card: '一条工具结果先给结论，再给参数和可展开的原始输出。',
  timeline: '多步检索被摊成一条时间线，跑到哪一步、还差几步都看得见。',
  diff: '补丁按行给出增删，可以只看变更，也能复制回工作区。',
  approval: '写入之前停下来问一次，确认项写清路径、大小和可撤销性。',
  error: '失败不藏起来：错误码、尝试次数和重试都摆在同一张卡上。',
};

const STATUS: Record<string, string> = {
  card: '完成',
  timeline: '运行中',
  diff: '已生成补丁',
  approval: '等待确认',
  error: '失败',
};

const TOOL: Record<string, string> = {
  card: 'read_file',
  timeline: 'search_and_summarize',
  diff: 'apply_patch',
  approval: 'write_file',
  error: 'search_web',
};

export default function ToolCall({ variant, tone, reduced, seed }: CraftedProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [changesOnly, setChangesOnly] = useState(false);
  const [decision, setDecision] = useState<'allow' | 'always' | 'deny' | null>(null);
  const [finished, setFinished] = useState(false);
  const [attempt, setAttempt] = useState(1);
  const [phase, setPhase] = useState<'fail' | 'retrying' | 'ok' | 'cached'>('fail');
  const [detail, setDetail] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (variant !== 'timeline') return;
    if (reduced) {
      setStep(STEPS.length);
      return;
    }
    if (step >= STEPS.length) return;
    const timer = window.setTimeout(() => setStep((value) => value + 1), 1250);
    return () => window.clearTimeout(timer);
  }, [variant, reduced, step]);

  useEffect(() => {
    if (!decision) return;
    if (decision === 'deny') {
      setFinished(true);
      return;
    }
    const timer = window.setTimeout(() => setFinished(true), 900);
    return () => window.clearTimeout(timer);
  }, [decision]);

  useEffect(() => {
    if (phase !== 'retrying') return;
    const timer = window.setTimeout(() => setPhase('ok'), 1400);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const copy = () => {
    try {
      void navigator.clipboard?.writeText(OUTPUT.join('\n'));
    } catch {
      /* 无剪贴板权限时仍给出回执 */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const retry = () => {
    if (attempt >= 3) return;
    setAttempt((value) => value + 1);
    setPhase('retrying');
  };

  const status = decision === 'deny' ? '已拒绝' : finished ? '完成' : STATUS[variant] ?? '完成';

  return (
    <div className={styles.root} data-variant={variant} data-tone={tone}>
      <div className={styles.meta}>
        <span>AI / 工具调用 / {variant}</span>
        <span className={styles.stamp}>{String(seed).padStart(2, '0')} · {tone}</span>
      </div>

      <section className={styles.panel} aria-label="工具调用">
        <header className={styles.panelHead}>
          <span className={styles.statusDot} data-state={status} aria-hidden="true" />
          <span className={styles.toolTag}>{TOOL[variant]}</span>
          <span className={styles.headMeta}>第 6 步 · {status}</span>
        </header>

        {variant === 'card' ? (
          <div className={styles.cardBody}>
            <div className={styles.cardTitle}>
              <h2 className={styles.cardName}>读取季度复盘，抽出结论与引用</h2>
              <span className={styles.dur}>1.2s</span>
            </div>
            <p className={styles.cardDesc}>只读，不修改文件。解析完成后保留原始段落位置。</p>
            <dl className={styles.params}>
              <div><dt>路径</dt><dd>docs/2025-Q3-review.md</dd></div>
              <div><dt>范围</dt><dd>第 12–18 页 · 仅结论段</dd></div>
              <div><dt>格式</dt><dd>markdown</dd></div>
            </dl>
            <div className={styles.output}>
              <div className={styles.outputHead}>
                <span>输出</span>
                <span className={styles.outputSize}>4.8 KB</span>
              </div>
              <ol className={styles.outputList}>
                {OUTPUT.map((line) => <li key={line}>{line}</li>)}
              </ol>
              {open ? <p className={styles.more}>… 另有 4 行元数据：解析器 2.4、UTF-8、读取 1.2 秒、缓存命中。</p> : null}
            </div>
            <div className={styles.cardFoot}>
              <button type="button" className={styles.ghost} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
                {open ? '收起输出' : '展开完整输出'}
              </button>
              <button type="button" className={styles.ghost} onClick={copy}>{copied ? '已复制' : '复制输出'}</button>
            </div>
          </div>
        ) : null}

        {variant === 'timeline' ? (
          <div className={styles.timelineBody}>
            <div className={styles.runHead}>
              <h2 className={styles.cardName}>检索并整理成三条结论</h2>
              <span className={styles.runCount}>{Math.min(step, STEPS.length)} / {STEPS.length} · 6.4s</span>
            </div>
            <ol className={styles.timeline}>
              {STEPS.map((item, index) => {
                const state = index < step ? 'done' : index === step ? 'running' : 'wait';
                return (
                  <li key={item.title} className={styles.step} data-state={state}>
                    <span className={styles.stepDot} aria-hidden="true">{state === 'done' ? '✓' : state === 'running' ? '●' : '·'}</span>
                    <div className={styles.stepBody}>
                      <div className={styles.stepHead}>
                        <span className={styles.stepTitle}>{item.title}</span>
                        <span className={styles.stepTime}>{index < step ? item.time : state === 'running' ? '计时中' : '—'}</span>
                      </div>
                      <p className={styles.stepDetail}>{item.detail}</p>
                      {state === 'running' ? (
                        <span className={styles.progress} role="progressbar" aria-label={item.title + ' 正在进行'} />
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className={styles.cardFoot}>
              <span className={styles.note}>
                {step >= STEPS.length ? '运行完成，结论已写入简报。' : '第一步是只读的，随时可以中止。'}
              </span>
              <button type="button" className={styles.ghost} onClick={() => setStep(0)}>重新运行</button>
            </div>
          </div>
        ) : null}

        {variant === 'diff' ? (
          <div className={styles.diffBody}>
            <div className={styles.diffHead}>
              <span className={styles.file}>src/onboarding/copy.ts</span>
              <span className={styles.statAdd}>+6</span>
              <span className={styles.statDel}>−2</span>
              <button
                type="button"
                className={styles.ghost}
                aria-pressed={changesOnly}
                onClick={() => setChangesOnly((value) => !value)}
              >
                {changesOnly ? '显示上下文' : '仅看变更'}
              </button>
            </div>
            <div className={styles.hunk} role="group" aria-label="补丁内容">
              {DIFF.filter((line) => !changesOnly || line.type !== 'ctx').map((line, index) => (
                <div key={line.type + line.no + index} className={styles.line} data-type={line.type}>
                  <span className={styles.lineNo}>{line.no}</span>
                  <span className={styles.lineMark} aria-hidden="true">{line.type === 'add' ? '+' : line.type === 'del' ? '−' : ' '}</span>
                  <code className={styles.lineText}>{line.text}</code>
                </div>
              ))}
            </div>
            <div className={styles.cardFoot}>
              <span className={styles.note}>1 个文件 · 由 apply_patch 生成 · 可回退</span>
              <div className={styles.footActions}>
                <button type="button" className={styles.ghost} onClick={copy}>{copied ? '已复制' : '复制补丁'}</button>
                <button type="button" className={styles.ghost} aria-pressed={changesOnly} onClick={() => setChangesOnly((value) => !value)}>
                  只看 +/−
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {variant === 'approval' ? (
          <div className={styles.approvalBody}>
            <div className={styles.approvalHead}>
              <span className={styles.badge}>等待确认</span>
              <h2 className={styles.cardName}>新建一份决策记录</h2>
            </div>
            <p className={styles.cardDesc}>
              工具准备写入 <code className={styles.code}>docs/decisions/0007-rate-limit.md</code>，不会覆盖已有文件。
            </p>
            <dl className={styles.params}>
              <div><dt>动作</dt><dd>新建 · 2.4 KB</dd></div>
              <div><dt>影响</dt><dd>仅项目内文件，不联网、不读凭据</dd></div>
              <div><dt>可撤销</dt><dd>是 · 写入前没有旧内容</dd></div>
            </dl>
            {decision ? (
              <div className={styles.decisionBox} data-kind={decision}>
                <span className={styles.decisionMark} aria-hidden="true">{decision === 'deny' ? '×' : '✓'}</span>
                <div>
                  <strong className={styles.decisionTitle}>
                    {decision === 'deny' ? '已拒绝，工具调用取消' : decision === 'always' ? '已允许，并且以后同类写入不再询问' : '已允许本次写入'}
                  </strong>
                  <p className={styles.decisionText}>
                    {decision === 'deny'
                      ? '没有写入任何文件，可以改完指令后重新发起。'
                      : finished ? '写入完成 · 2.4 KB · 用时 0.6 秒。' : '正在写入，稍等片刻…'}
                  </p>
                  {decision === 'deny' ? (
                    <button type="button" className={styles.ghost} onClick={() => { setDecision(null); setFinished(false); }}>
                      重新发起
                    </button>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className={styles.approvalActions}>
                <button type="button" className={styles.primary} onClick={() => setDecision('allow')}>允许一次</button>
                <button type="button" className={styles.ghost} onClick={() => setDecision('always')}>总是允许</button>
                <button type="button" className={styles.danger} onClick={() => setDecision('deny')}>拒绝</button>
              </div>
            )}
          </div>
        ) : null}

        {variant === 'error' ? (
          <div className={styles.errorBody}>
            <div className={styles.errorHead}>
              <span className={styles.errCode}>E_TIMEOUT</span>
              <span className={styles.errMeta}>第 {attempt} 次尝试 · 30 秒后超时</span>
            </div>
            <p className={styles.cardDesc}>查询「2025 Q3 留存 行业基准」时上游没有返回任何结果，工具停在等待状态。</p>
            {phase === 'ok' ? (
              <p className={styles.ok}>重试成功：命中 3 条基准数据，已写入简报脚注。</p>
            ) : phase === 'cached' ? (
              <p className={styles.ok}>已改用本地缓存（10 月 28 日），数据可能不是最新。</p>
            ) : phase === 'retrying' ? (
              <p className={styles.retrying}>正在重试 · 已等待 1.4 秒 · 最多 3 次</p>
            ) : (
              <p className={styles.failLine}>失败原因：上游无响应。可以重试，也可以先用缓存把结论写完。</p>
            )}
            <div className={styles.errorActions}>
              <button
                type="button"
                className={styles.primary}
                onClick={retry}
                disabled={phase === 'retrying' || attempt >= 3 || phase === 'ok'}
              >
                {attempt >= 3 ? '重试已用完' : phase === 'ok' ? '已恢复' : '重试'}
              </button>
              <button type="button" className={styles.ghost} onClick={() => setPhase('cached')}>改用本地缓存</button>
              <button type="button" className={styles.ghost} aria-expanded={detail} onClick={() => setDetail((value) => !value)}>
                {detail ? '收起详情' : '错误详情'}
              </button>
            </div>
            {detail ? (
              <pre className={styles.trace}>{'at fetch (tools/search.ts:41)\nat callTool (runtime/tool.ts:118)\ncause: ETIMEDOUT 30000ms'}</pre>
            ) : null}
          </div>
        ) : null}

        <footer className={styles.foot}>
          <span className={styles.footText}>{HINTS[variant]}</span>
          <span className={styles.kbd} aria-hidden="true">⌘ K 查看日志</span>
        </footer>
      </section>

      <div className={styles.rule} aria-hidden="true" />
    </div>
  );
}
