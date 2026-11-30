import { useEffect, useState } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const QUESTION = '把 Q3 复盘里的结论整理成一页简报，三条就够，别用长句。';

const FULL =
  '三条结论：第一，留存下滑集中在注册后第三天，问题不在渠道；第二，引导话术把「立即购买」放在首屏，劝走了 41% 的新用户；第三，改回体验优先的文案后，曲线需要两周才回升。';

const LINES = [
  '留存下滑集中在注册后第三天，问题不在渠道。',
  '引导话术把「立即购买」放在首屏，劝走了 41% 的新用户。',
  '改回体验优先的文案后，曲线需要两周才回升。',
];

export default function Message({ variant, tone, reduced, seed }: CraftedProps) {
  const [copied, setCopied] = useState(false);
  const [quoted, setQuoted] = useState(false);
  const [resent, setResent] = useState(0);
  const [helpful, setHelpful] = useState(false);
  const [index, setIndex] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [retry, setRetry] = useState(0);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(QUESTION);
  const [saved, setSaved] = useState(false);
  const [regenerated, setRegenerated] = useState(false);

  const streaming = variant === 'streaming';
  const done = index >= FULL.length;

  useEffect(() => {
    if (!streaming) return;
    if (reduced) {
      setIndex(FULL.length);
      return;
    }
    if (stopped || index >= FULL.length) return;
    const timer = window.setTimeout(() => setIndex((value) => Math.min(FULL.length, value + 2)), 65);
    return () => window.clearTimeout(timer);
  }, [streaming, reduced, stopped, index]);

  useEffect(() => {
    if (retry !== 1) return;
    const timer = window.setTimeout(() => setRetry(2), 1500);
    return () => window.clearTimeout(timer);
  }, [retry]);

  useEffect(() => {
    if (!regenerated) return;
    const timer = window.setTimeout(() => setRegenerated(false), 2600);
    return () => window.clearTimeout(timer);
  }, [regenerated]);

  const copy = (value: string) => {
    try {
      void navigator.clipboard?.writeText(value);
    } catch {
      /* 沙箱里没有剪贴板权限时仍给出回执 */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const quote = () => {
    setQuoted(true);
    window.setTimeout(() => setQuoted(false), 1800);
  };

  const resend = () => {
    setResent(1);
    window.setTimeout(() => setResent(2), 900);
    window.setTimeout(() => setResent(3), 2200);
  };

  const saveEdit = () => {
    setEditing(false);
    setSaved(true);
    setRegenerated(true);
  };

  const shown = streaming ? FULL.slice(0, index) : FULL;

  return (
    <div className={styles.root} data-variant={variant} data-tone={tone}>
      <div className={styles.meta}>
        <span>AI / 消息 / {variant === 'user' ? '用户' : variant === 'assistant' ? '助手' : variant === 'streaming' ? '流式' : variant === 'error' ? '错误' : '编辑'}</span>
        <span className={styles.stamp}>{String(seed).padStart(2, '0')} · {tone}</span>
      </div>

      <section className={styles.thread} aria-label="对话消息">
        <header className={styles.threadHead}>
          <span>季度复盘 · 摘要</span>
          <span className={styles.threadMeta}>3 条消息 · 04:12</span>
        </header>

        <div className={styles.messages}>
          {variant === 'edit' ? (
            <div className={styles.msgUser}>
              {editing ? (
                <div className={styles.editBox}>
                  <textarea
                    className={styles.editArea}
                    rows={3}
                    value={draft}
                    aria-label="编辑已发送的消息"
                    onChange={(event) => setDraft(event.target.value)}
                  />
                  <div className={styles.editActions}>
                    <button type="button" className={styles.primary} onClick={saveEdit} disabled={!draft.trim()}>
                      保存并重发
                    </button>
                    <button
                      type="button"
                      className={styles.ghost}
                      onClick={() => {
                        setDraft(QUESTION);
                        setEditing(false);
                      }}
                    >
                      取消
                    </button>
                    <span className={styles.editNote}>保存后，后面的回答会重新生成。</span>
                  </div>
                </div>
              ) : (
                <>
                  <div className={styles.bubble}>{saved ? draft : QUESTION}</div>
                  <div className={styles.userMeta}>
                    你 · 04:1{saved ? '3' : '2'}
                    {saved ? <span className={styles.edited}>已编辑</span> : null}
                    <button type="button" className={styles.inlineAction} onClick={() => setEditing(true)}>
                      编辑
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : null}

          {variant === 'user' ? (
            <>
              <div className={styles.msgUser}>
                <div className={styles.bubble}>{QUESTION}</div>
                <div className={styles.userMeta}>你 · 04:12 · 已读</div>
                <div className={styles.actions}>
                  <button type="button" className={styles.act} onClick={() => copy(QUESTION)}>
                    {copied ? '已复制' : '复制'}
                  </button>
                  <button type="button" className={styles.act} onClick={quote}>
                    {quoted ? '已引用' : '引用'}
                  </button>
                  <button type="button" className={styles.act} onClick={resend}>
                    {resent === 1 ? '正在重发' : resent >= 2 ? '已重发' : '重发'}
                  </button>
                </div>
              </div>
              <div className={styles.msgAssistant}>
                <span className={styles.rail} aria-hidden="true" />
                <span className={styles.avatar} aria-hidden="true">A</span>
                <div className={styles.assistantBody}>
                  <div className={styles.who}>
                    阿特拉斯 <span className={styles.model}>Atlas-3</span>
                  </div>
                  <p className={styles.note}>
                    {resent === 1
                      ? '正在按原问题重新组织三条结论…'
                      : resent >= 2
                        ? '已重新生成，用时 2.1 秒。'
                        : quoted
                          ? '已把这句话放进引用区，可以接着补充你的判断。'
                          : '收到，先按三条结论组织，避免长句。'}
                  </p>
                </div>
              </div>
            </>
          ) : null}

          {variant === 'assistant' || variant === 'streaming' || variant === 'error' ? (
            <>
              <div className={styles.msgUser}>
                <div className={styles.bubbleSmall}>{QUESTION}</div>
                <div className={styles.userMeta}>你 · 04:12</div>
              </div>

              <div className={styles.msgAssistant}>
                <span className={styles.rail} aria-hidden="true" />
                <span className={styles.avatar} aria-hidden="true">A</span>
                <div className={styles.assistantBody}>
                  <div className={styles.who}>
                    阿特拉斯 <span className={styles.model}>Atlas-3</span>
                    <span className={styles.whoTime}>
                      {variant === 'streaming' ? (done ? '04:13 · 已完成' : '正在回答') : '04:13'}
                    </span>
                  </div>

                  {variant === 'error' ? (
                    <>
                      <p className={styles.bodyText}>
                        {retry === 2
                          ? FULL
                          : '三条结论：第一，留存下滑集中在注册后第三天，问题不在渠道；第二，引导话术把「立即购买」放在首屏，劝走了 41% 的新用户'}
                        {retry === 2 ? null : <span className={styles.cut}>…</span>}
                      </p>
                      {retry === 1 ? (
                        <div className={styles.retrying} role="status">
                          <span className={styles.retryBar} aria-hidden="true" />
                          第 2 次尝试连接 · 已重收 96 字
                        </div>
                      ) : retry === 2 ? (
                        <p className={styles.recovered}>连接恢复，剩余三条已补齐，用时 3.4 秒。</p>
                      ) : (
                        <div className={styles.error} role="alert">
                          <div className={styles.errorHead}>
                            <span className={styles.errorCode}>ERR_STREAM_ABORTED</span>
                            <span>连接在 428 字处中断</span>
                          </div>
                          <div className={styles.errorActions}>
                            <button type="button" className={styles.primary} onClick={() => setRetry(1)}>重试</button>
                            <button type="button" className={styles.ghost} onClick={() => copy('三条结论：第一，留存下滑集中在注册后第三天')}>
                              {copied ? '已复制' : '复制已生成部分'}
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <p className={styles.bodyText}>
                        {variant === 'streaming' ? shown : FULL}
                        {variant === 'streaming' && !done ? <span className={styles.caret} aria-hidden="true" /> : null}
                      </p>
                      {variant === 'assistant' ? (
                        <div className={styles.sources}>
                          <span className={styles.source}>Q3 复盘 · p.12</span>
                          <span className={styles.source}>留存曲线.csv</span>
                          <span className={styles.sourceMuted}>2 处引用</span>
                        </div>
                      ) : null}
                      {variant === 'streaming' && stopped ? (
                        <div className={styles.stopped}>已停止 · 保留 {shown.length} 字</div>
                      ) : null}
                    </>
                  )}

                  {variant === 'assistant' ? (
                    <div className={styles.actions}>
                      <button type="button" className={styles.act} onClick={() => copy(FULL)}>
                        {copied ? '已复制' : '复制'}
                      </button>
                      <button type="button" className={styles.act} onClick={resend}>
                        {resent === 1 ? '正在重写' : resent >= 2 ? '已重写' : '重新生成'}
                      </button>
                      <button
                        type="button"
                        className={styles.act}
                        aria-pressed={helpful}
                        onClick={() => setHelpful((value) => !value)}
                      >
                        {helpful ? '有帮助 ✓' : '有帮助'}
                      </button>
                    </div>
                  ) : null}

                  {variant === 'streaming' ? (
                    <div className={styles.streamFoot}>
                      <span className={styles.tokens}>{shown.length} 字 · {done ? '2.8 秒' : '生成中'}</span>
                      {done ? (
                        <button type="button" className={styles.act} onClick={() => copy(FULL)}>
                          {copied ? '已复制' : '复制'}
                        </button>
                      ) : (
                        <button type="button" className={styles.act} onClick={() => setStopped(true)} disabled={stopped}>
                          {stopped ? '已停止' : '停止生成'}
                        </button>
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
            </>
          ) : null}

          {variant === 'edit' && saved ? (
            <div className={styles.msgAssistant}>
              <span className={styles.rail} aria-hidden="true" />
              <span className={styles.avatar} aria-hidden="true">A</span>
              <div className={styles.assistantBody}>
                <div className={styles.who}>
                  阿特拉斯
                  <span className={styles.whoTime}>{regenerated ? '按修改重新回答' : '04:13'}</span>
                </div>
                <p className={styles.bodyText}>
                  {regenerated ? '指令已更新：一页、三条、短句。正在按新要求重排。' : '已按「一页、三条、短句」重新排版，前两条保持不变。'}
                </p>
                <div className={styles.actions}>
                  <button type="button" className={styles.act} onClick={() => setEditing(true)}>再次编辑</button>
                  <button type="button" className={styles.act} onClick={() => setRegenerated(true)}>重新生成</button>
                </div>
              </div>
            </div>
          ) : null}

          {variant === 'edit' && !saved ? (
            <div className={styles.msgAssistant}>
              <span className={styles.rail} aria-hidden="true" />
              <span className={styles.avatar} aria-hidden="true">A</span>
              <div className={styles.assistantBody}>
                <div className={styles.who}>
                  阿特拉斯 <span className={styles.whoTime}>04:13</span>
                </div>
                <p className={styles.bodyText}>
                  先回答旧问题：三条结论是留存、首屏话术和两周恢复期。改完指令后，这一条会跟着重写。
                </p>
              </div>
            </div>
          ) : null}
        </div>

        <div className={styles.foot}>
          <span className={styles.footText}>
            {variant === 'user'
              ? '消息属于发送者：右对齐、带时间，动作贴着消息而不是浮在页面上。'
              : variant === 'assistant'
                ? '回答不套气泡：左侧一根竖线，把阅读宽度交给正文。'
                : variant === 'streaming'
                  ? '流式回答逐字到达，停止之后保留已经生成的部分。'
                  : variant === 'error'
                    ? '出错时保留半截回答，先解释断在哪里，再提供重试。'
                    : '编辑已发送的消息，会让后续回答重新生成，并留下「已编辑」的痕迹。'}
          </span>
          <span className={styles.kbd} aria-hidden="true">↑ ↓ 浏览</span>
        </div>
      </section>

      <div className={styles.rule} aria-hidden="true" />
    </div>
  );
}
