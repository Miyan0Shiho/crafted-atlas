import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

type Meta = { title: string; hint: string };

const META: Record<string, Meta> = {
  plain: { title: '一句话开始', hint: '按 Enter 发送，Shift + Enter 换行；发送后会留下一行回执。' },
  chips: { title: '带上上下文', hint: '点选资料夹里的文件，它们会随这句话一起发出去。' },
  mention: { title: '点名一个人', hint: '输入 @ 唤出名单，↑ ↓ 移动，Enter 选中。' },
  voice: { title: '按住说话', hint: '按住麦克风或空格键录音，松开后转成可继续修改的文字。' },
  expand: { title: '让它长出来', hint: '聚焦后输入框展开，附件、上下文和语气一起露出来。' },
};

const FILES = [
  { id: 'q3', name: '2025-Q3 复盘.md', size: '18 KB' },
  { id: 'note', name: '访谈纪要 · 王砚', size: '6 KB' },
  { id: 'csv', name: '留存曲线.csv', size: '42 KB' },
];

const PEOPLE = [
  { id: 'lin', name: '林知远', role: '增长' },
  { id: 'wang', name: '王砚', role: '工程' },
  { id: 'zhou', name: '周叙', role: '设计' },
];

const DENSITIES = ['简洁', '标准', '展开'];

const stamp = (seconds: number) => `0:${String(seconds).padStart(2, '0')}`;

export default function PromptBar({ variant, tone, reduced, seed }: CraftedProps) {
  const meta = META[variant] ?? META.plain;
  const [text, setText] = useState('');
  const [receipt, setReceipt] = useState('');
  const [picked, setPicked] = useState<string[]>(['q3', 'note']);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [mentionIndex, setMentionIndex] = useState(0);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [focused, setFocused] = useState(false);
  const [density, setDensity] = useState(1);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  const open = variant === 'expand' && (focused || text.length > 0);

  const send = () => {
    const value = text.trim();
    if (!value) {
      setReceipt('先写下一句话，再按发送。');
      return;
    }
    const parts = [`已发送 · ${value.length} 字`];
    if (variant === 'chips') parts.push(`${picked.length} 份上下文`);
    if (variant === 'mention') parts.push('1 次点名');
    if (variant === 'voice') parts.push('语音转写');
    if (variant === 'expand') parts.push(`${DENSITIES[density]}语气`);
    setReceipt(`${parts.join(' · ')}，阿特拉斯正在读。`);
    setText('');
    setMentionOpen(false);
  };

  const change = (value: string) => {
    setText(value);
    setReceipt('');
    if (variant !== 'mention') return;
    const at = value.lastIndexOf('@');
    const tail = at >= 0 ? value.slice(at + 1) : '';
    setMentionOpen(at >= 0 && !tail.includes(' ') && !tail.includes('@'));
    setMentionIndex(0);
  };

  const pickPerson = (person: (typeof PEOPLE)[number]) => {
    const at = text.lastIndexOf('@');
    const next = at >= 0 ? `${text.slice(0, at)}@${person.name} ` : `${text}@${person.name} `;
    setText(next);
    setMentionOpen(false);
    setReceipt(`已把 ${person.name} 加入这句话的收件人。`);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const startRecord = () => {
    if (variant !== 'voice' || recording) return;
    setReceipt('');
    setElapsed(0);
    setRecording(true);
  };

  const stopRecord = () => {
    if (variant !== 'voice' || !recording) return;
    setRecording(false);
    setElapsed(0);
    setText('把第三季度留存的结论压成三条，语气克制一点。');
    setReceipt('转写完成，可以改完再发。');
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (variant === 'mention' && mentionOpen) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setMentionIndex((index) => (index + 1) % PEOPLE.length);
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setMentionIndex((index) => (index - 1 + PEOPLE.length) % PEOPLE.length);
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        pickPerson(PEOPLE[mentionIndex]);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        setMentionOpen(false);
        return;
      }
    }
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };

  return (
    <div className={styles.root} data-variant={variant} data-tone={tone}>
      <div className={styles.meta}>
        <span>AI / 提示条 / {meta.title}</span>
        <span className={styles.stamp}>{String(seed).padStart(2, '0')} · {tone}</span>
      </div>

      <section className={styles.panel} aria-label="提示条">
        <header className={styles.panelHead}>
          <span className={styles.dot} aria-hidden="true" />
          <span className={styles.thread}>季度复盘 · 第 14 轮</span>
          <span className={styles.model}>Atlas-3 · 上下文 {variant === 'chips' ? picked.length : 2}/3</span>
        </header>

        {variant === 'chips' ? (
          <div className={styles.ctxRow} role="group" aria-label="上下文文件">
            <span className={styles.ctxLabel}>上下文</span>
            {FILES.map((file) => {
              const on = picked.includes(file.id);
              return (
                <button
                  key={file.id}
                  type="button"
                  aria-pressed={on}
                  className={`${styles.chip} ${on ? styles.chipOn : ''}`}
                  onClick={() =>
                    setPicked((prev) => (prev.includes(file.id) ? prev.filter((id) => id !== file.id) : [...prev, file.id]))
                  }
                >
                  <span className={styles.chipMark} aria-hidden="true">{on ? '✓' : '+'}</span>
                  {file.name}
                  <span className={styles.chipSize}>{file.size}</span>
                </button>
              );
            })}
          </div>
        ) : null}

        <div className={`${styles.composer} ${open ? styles.composerOpen : ''}`}>
          {variant === 'voice' ? (
            <div className={styles.voiceRow}>
              <button
                type="button"
                className={`${styles.mic} ${recording ? styles.micOn : ''}`}
                aria-pressed={recording}
                aria-label={recording ? '松开结束录音' : '按住开始录音'}
                onPointerDown={(event) => { event.preventDefault(); startRecord(); }}
                onPointerUp={stopRecord}
                onPointerLeave={stopRecord}
                onPointerCancel={stopRecord}
                onKeyDown={(event) => {
                  if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
                    event.preventDefault();
                    startRecord();
                  }
                }}
                onKeyUp={(event) => {
                  if (event.key === ' ' || event.key === 'Enter') stopRecord();
                }}
                onContextMenu={(event) => event.preventDefault()}
              >
                <span className={styles.micIcon} aria-hidden="true">{recording ? '■' : '●'}</span>
              </button>
              <div className={styles.voiceBody}>
                <div className={styles.voiceHead}>
                  <span>{recording ? '正在听…' : text ? '转写完成' : '按住说话'}</span>
                  <span className={styles.time}>{recording ? stamp(elapsed) : text ? '0:11' : '0:00'}</span>
                </div>
                <div className={styles.wave} data-live={recording ? '1' : '0'} aria-hidden="true">
                  {Array.from({ length: 26 }).map((_, index) => (
                    <i
                      key={index}
                      style={{
                        height: `${20 + ((index * 37 + seed * 11) % 64)}%`,
                        animationDelay: `${index * 45}ms`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {variant === 'expand' ? (
            <textarea
              className={styles.area}
              rows={open ? 3 : 1}
              value={text}
              placeholder={open ? '说清楚要改什么，阿特拉斯会先复述再动手。' : '描述你要的改动，例如：把发布流程拆成两步'}
              aria-label="提示内容"
              onChange={(event) => change(event.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyDown={onKeyDown}
            />
          ) : (
            <input
              ref={inputRef}
              className={styles.input}
              value={text}
              placeholder={
                variant === 'voice'
                  ? '转写结果会出现在这里，可以继续修改'
                  : variant === 'mention'
                    ? '输入 @ 叫上负责的同学'
                    : '问点具体的，例如：这周哪些指标值得担心？'
              }
              aria-label="提示内容"
              onChange={(event) => change(event.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => {
                setFocused(false);
                if (variant === 'mention') window.setTimeout(() => setMentionOpen(false), 160);
              }}
              onKeyDown={onKeyDown}
            />
          )}

          {variant === 'mention' && mentionOpen ? (
            <div className={styles.mention} role="listbox" aria-label="提及成员">
              {PEOPLE.map((person, index) => (
                <button
                  key={person.id}
                  type="button"
                  role="option"
                  aria-selected={index === mentionIndex}
                  className={`${styles.mentionItem} ${index === mentionIndex ? styles.mentionOn : ''}`}
                  onMouseEnter={() => setMentionIndex(index)}
                  onClick={() => pickPerson(person)}
                >
                  <span className={styles.avatar} aria-hidden="true">{person.name.slice(0, 1)}</span>
                  <span className={styles.mentionName}>{person.name}</span>
                  <span className={styles.role}>{person.role}</span>
                  <span className={styles.handle}>@{person.id}</span>
                </button>
              ))}
            </div>
          ) : null}

          {variant === 'expand' && open ? (
            <div className={styles.toolbar}>
              <div className={styles.actions}>
                <button type="button" className={styles.ghost}>附件</button>
                <button type="button" className={styles.ghost}>上下文 2</button>
              </div>
              <div className={styles.seg} role="group" aria-label="回答长度">
                {DENSITIES.map((item, index) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={index === density}
                    className={index === density ? styles.segOn : ''}
                    onClick={() => setDensity(index)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className={styles.bar}>
            <span className={styles.count}>
              {variant === 'chips'
                ? `${picked.length} / 3 份资料`
                : variant === 'voice'
                  ? recording ? '录音中' : stamp(0)
                  : `${text.length} / 2000`}
            </span>
            <button
              type="button"
              className={styles.send}
              onClick={send}
              disabled={variant === 'voice' && recording}
              aria-label="发送"
            >
              <span>发送</span>
              <span className={styles.arrow} aria-hidden="true">↑</span>
            </button>
          </div>
        </div>

        <div className={styles.foot}>
          <span className={styles.hint}>{receipt || meta.hint}</span>
          <span className={styles.kbd} aria-hidden="true">Enter ↵</span>
        </div>
      </section>

      <div className={styles.under}>
        <span className={styles.underLabel}>上一条</span>
        <button
          type="button"
          className={styles.continue}
          onClick={() => { change('把留存下滑拆成三个可以验证的假设。'); inputRef.current?.focus(); }}
        >
          把留存下滑拆成三个可以验证的假设
        </button>
      </div>
      <div className={styles.rule} aria-hidden="true" />
    </div>
  );
}
