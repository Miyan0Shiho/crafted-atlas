import { useRef, useState } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const COPY: Record<string, { kicker: string; title: string; hint: string }> = {
  underline: { kicker: '记录 / 01', title: '写下一个标题', hint: '下划线只在聚焦时生长，像笔尖落纸。' },
  boxed: { kicker: '记录 / 02', title: '归档这条纪要', hint: '四角先亮，边界随后合拢。' },
  floating: { kicker: '记录 / 03', title: '它属于哪个项目', hint: '标签浮起时，标题也已经准备好了。' },
  inline: { kicker: '记录 / 04', title: '把项目写进句子里', hint: '按 Enter 落笔，点已落笔的文字可以重写。' },
  validation: { kicker: '记录 / 05', title: '提交前先自检', hint: '三条规则逐条亮起，错误不会留到最后。' },
};

const SUGGESTIONS = ['秋季版本', '接口对齐', '客户回访'];
const CHECKS = (value: string) => [
  { label: '至少 6 个字符', ok: value.trim().length >= 6 },
  { label: '包含一个数字', ok: /\d/.test(value) },
  { label: '以「记-」开头', ok: value.startsWith('记-') },
];

export default function TextField({ variant, tone, reduced, seed }: CraftedProps) {
  const [value, setValue] = useState('');
  const [focus, setFocus] = useState(false);
  const [touched, setTouched] = useState(false);
  const [flash, setFlash] = useState<'' | 'ok'>('');
  const [committed, setCommitted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const copy = COPY[variant] || COPY.underline;
  const checks = CHECKS(value);
  const valid = checks.every((check) => check.ok);

  const commit = () => {
    if (!value.trim()) return;
    setFlash('ok');
    setTouched(false);
    window.setTimeout(() => setFlash(''), 1800);
  };

  const strikeInline = () => {
    if (!value.trim()) return;
    setCommitted(true);
    setFocus(false);
  };

  return (
    <div className={styles.root} data-variant={variant} data-tone={tone} data-reduced={reduced ? 'true' : undefined}>
      <div className={styles.meta}>
        <span>{copy.kicker} · 文本字段</span>
        <span className={styles.counter}>{String(seed).padStart(2, '0')} / {tone}</span>
      </div>

      <div className={styles.sheet}>
        <div className={styles.head}>
          <h3 className={styles.title}>{copy.title}</h3>
          <span className={styles.count}>{String(value.length).padStart(2, '0')} / 24</span>
        </div>

        {variant === 'underline' ? (
          <div className={styles.body}>
            <label className={styles.ulField} data-focus={focus || undefined}>
              <span className={styles.ulLabel}>标题</span>
              <input
                className={styles.ulInput}
                value={value}
                maxLength={24}
                placeholder="例如：记-0927 版本评审"
                onChange={(event) => setValue(event.target.value)}
                onFocus={() => setFocus(true)}
                onBlur={() => setFocus(false)}
              />
              <span className={styles.ulLine} aria-hidden="true"><span /></span>
            </label>
            <div className={styles.ulFoot}>
              <span>{value ? '草稿已保存 · 刚刚' : '按 Tab 聚焦，下划线出现'}</span>
              <span className={styles.mono}>{value.length} 字</span>
            </div>
            <div className={styles.recent} aria-label="最近记录">
              <span>最近</span>
              <span>记-0926 导航走查</span>
              <span>记-0924 字体回退</span>
            </div>
          </div>
        ) : null}

        {variant === 'boxed' ? (
          <div className={styles.body}>
            <div className={styles.boxField} data-focus={focus || undefined} data-filled={value ? 'true' : undefined}>
              <i className={styles.corner + ' ' + styles.c1} aria-hidden="true" />
              <i className={styles.corner + ' ' + styles.c2} aria-hidden="true" />
              <i className={styles.corner + ' ' + styles.c3} aria-hidden="true" />
              <i className={styles.corner + ' ' + styles.c4} aria-hidden="true" />
              <input
                className={styles.boxInput}
                value={value}
                maxLength={24}
                placeholder="输入纪要标题"
                onChange={(event) => setValue(event.target.value)}
                onFocus={() => setFocus(true)}
                onBlur={() => setFocus(false)}
              />
              <span className={styles.boxTip}>{value ? '继续输入或归档' : '最多 24 字'}</span>
            </div>
            <div className={styles.boxRow}>
              <button type="button" className={styles.ghost} onClick={() => setValue('')}>存为草稿</button>
              <button type="button" className={styles.primary} onClick={commit}>归档 →</button>
            </div>
            <p className={styles.status} role="status">{flash === 'ok' ? '已归档 · 可在「本周记录」里找到' : '归档后不可修改，请确认标题。'}</p>
          </div>
        ) : null}

        {variant === 'floating' ? (
          <div className={styles.body}>
            <label className={styles.floatField} data-lifted={focus || value.length > 0 ? 'true' : undefined}>
              <span className={styles.floatLabel}>项目名称</span>
              <input
                className={styles.floatInput}
                value={value}
                maxLength={24}
                placeholder=" "
                onChange={(event) => setValue(event.target.value)}
                onFocus={() => setFocus(true)}
                onBlur={() => setFocus(false)}
              />
            </label>
            <div className={styles.chips}>
              {SUGGESTIONS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={styles.chip}
                  data-on={value === tag ? 'true' : undefined}
                  onClick={() => setValue(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
            <p className={styles.preview}>将写入：<strong>{value || '尚未命名'}</strong></p>
          </div>
        ) : null}

        {variant === 'inline' ? (
          <div className={styles.body}>
            <p className={styles.sentence}>
              把这条记录归入
              {committed ? (
                <button
                  type="button"
                  className={styles.inlineValue}
                  onClick={() => {
                    setCommitted(false);
                    setFocus(true);
                    window.setTimeout(() => inputRef.current?.focus(), 0);
                  }}
                >
                  {value}
                </button>
              ) : (
                <span className={styles.inlineWrap}>
                  <input
                    ref={inputRef}
                    className={styles.inlineInput}
                    value={value}
                    maxLength={12}
                    style={{ width: Math.max(4, value.length + 1) + 'ch' }}
                    placeholder="某个项目"
                    onChange={(event) => setValue(event.target.value)}
                    onFocus={() => setFocus(true)}
                    onBlur={() => setFocus(false)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        strikeInline();
                      }
                      if (event.key === 'Escape') {
                        setValue('');
                        setCommitted(false);
                      }
                    }}
                  />
                </span>
              )}
              ，交给周会继续。
            </p>
            <div className={styles.inlineFoot}>
              <span>{committed ? '已落笔 · 句子里的位置固定了' : 'Enter 确认 · Esc 清空'}</span>
              <button type="button" className={styles.textBtn} onClick={() => { setCommitted(false); setValue(''); }}>
                {committed ? '重新写' : '清空'}
              </button>
            </div>
          </div>
        ) : null}

        {variant === 'validation' ? (
          <form
            className={styles.body}
            onSubmit={(event) => {
              event.preventDefault();
              if (!valid) {
                setTouched(true);
                return;
              }
              commit();
            }}
          >
            <div className={styles.valWrap} data-error={touched && !valid ? 'true' : undefined} data-ok={value && valid ? 'true' : undefined}>
              <input
                className={styles.valInput}
                value={value}
                maxLength={24}
                placeholder="记-0927 版本评审"
                aria-invalid={touched && !valid}
                aria-describedby="val-rules"
                onChange={(event) => { setValue(event.target.value); setTouched(true); }}
                onFocus={() => setFocus(true)}
                onBlur={() => { setFocus(false); setTouched(true); }}
              />
              <span className={styles.valMark} aria-hidden="true">{value && valid ? '✓' : '!'}</span>
            </div>
            <ul id="val-rules" className={styles.rules}>
              {checks.map((check) => (
                <li key={check.label} data-ok={check.ok ? 'true' : undefined}>
                  <i aria-hidden="true">{check.ok ? '✓' : '·'}</i>{check.label}
                </li>
              ))}
            </ul>
            <div className={styles.valRow}>
              <span className={styles.valMsg} role="status">
                {flash === 'ok' ? '已提交，等待复核。' : touched && !valid ? '还有规则没有满足。' : '规则全部满足后才能提交。'}
              </span>
              <button type="submit" className={styles.primary}>提交</button>
            </div>
          </form>
        ) : null}

        <p className={styles.hint}>{copy.hint}</p>
      </div>
      <div className={styles.rule} aria-hidden="true" />
    </div>
  );
}
