import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { CraftedProps } from '../../types';
import styles from './index.module.css';

const STATUS = [
  { label: '正常', note: '近 24 小时无异常' },
  { label: '降级', note: '响应变慢，已自动限流' },
  { label: '故障', note: '暂不可用，已派单处理' },
];

const SERVICES = [
  { name: '政务门户', host: 'portal.city.gov', latency: 32, state: 0 },
  { name: '统一支付', host: 'pay.city.gov', latency: 186, state: 1 },
  { name: '预约挂号', host: 'health.city.gov', latency: 41, state: 0 },
  { name: '公交到站', host: 'bus.city.gov', latency: 28, state: 0 },
];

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
        <span>FEEDBACK / 状态</span>
        <span>{String(seed).padStart(2, '0')} · {tone}</span>
      </header>
      <div className={styles.head}>
        <h2 className={styles.title}>城市服务 · 运行值班</h2>
        <p className={styles.deck}>在线、降级、故障：状态要在一眼之内被分清，也要留下追溯的入口。</p>
      </div>
      <div className={styles.body}>{children}</div>
      <footer className={styles.foot}>
        <span className={styles.caption}>{caption}</span>
        <span className={styles.shift}>夜班 22:00 — 06:00 · 值班员 周野</span>
      </footer>
    </div>
  );
}

function BadgePanel({ tone, seed }: { tone: string; seed: number }) {
  const [states, setStates] = useState(SERVICES.map((s) => s.state));
  const issues = states.filter((s) => s > 0).length;
  return (
    <Frame variant="badge" tone={tone} seed={seed} caption="点按徽标即可轮转状态，摘要和待办会一起变化。">
      <div className={styles.summary}>
        <span className={styles.summaryBig}>{issues === 0 ? '全部正常' : `${issues} 项需关注`}</span>
        <span className={styles.note}>最近刷新 16:52 · 每 30 秒轮询</span>
      </div>
      <div className={styles.serviceList}>
        {SERVICES.map((service, index) => (
          <div key={service.name} className={styles.serviceRow}>
            <span className={styles.serviceName}>
              <b>{service.name}</b>
              <em>{service.host}</em>
            </span>
            <span className={styles.latency}>{service.latency} ms</span>
            <button
              type="button"
              className={styles.badge}
              data-state={states[index]}
              aria-label={`${service.name}：${STATUS[states[index]].label}，点按切换`}
              onClick={() => setStates((prev) => prev.map((v, i) => (i === index ? (v + 1) % STATUS.length : v)))}
            >
              <i aria-hidden="true" />
              {STATUS[states[index]].label}
            </button>
          </div>
        ))}
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>{issues > 0 ? STATUS[1].note : '所有入口均可访问。'}</span>
        <button type="button" className={styles.action} onClick={() => setStates(SERVICES.map((s) => s.state))}>复位状态</button>
      </div>
    </Frame>
  );
}

function DotPanel({ tone, seed }: { tone: string; seed: number }) {
  const [active, setActive] = useState(1);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const move = (step: number) => {
    const next = (active + step + SERVICES.length) % SERVICES.length;
    setActive(next);
    refs.current[next]?.focus();
  };
  const service = SERVICES[active];
  return (
    <Frame variant="dot" tone={tone} seed={seed} caption="上下方向键在服务之间移动，右侧详情随之切换。">
      <div className={styles.dotLayout}>
        <div
          className={styles.dotList}
          role="group"
          aria-label="服务状态列表"
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowRight') { event.preventDefault(); move(1); }
            if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
          }}
        >
          {SERVICES.map((item, index) => (
            <button
              key={item.name}
              ref={(node) => { refs.current[index] = node; }}
              type="button"
              className={styles.dotRow}
              aria-pressed={active === index}
              onClick={() => setActive(index)}
            >
              <i className={styles.dot} data-state={item.state} aria-hidden="true" />
              <span className={styles.dotName}>{item.name}</span>
              <span className={styles.dotLatency}>{item.latency} ms</span>
            </button>
          ))}
        </div>
        <div className={styles.dotDetail} aria-live="polite">
          <span className={styles.dotKicker}>当前选中</span>
          <h3>{service.name}</h3>
          <span className={styles.badgeStatic} data-state={service.state}>
            <i aria-hidden="true" />{STATUS[service.state].label}
          </span>
          <p>{STATUS[service.state].note}</p>
          <dl>
            <div><dt>入口</dt><dd>{service.host}</dd></div>
            <div><dt>延迟</dt><dd>{service.latency} ms</dd></div>
            <div><dt>值班</dt><dd>周野 · 夜班</dd></div>
          </dl>
        </div>
      </div>
    </Frame>
  );
}

function BannerPanel({ tone, seed }: { tone: string; seed: number }) {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  return (
    <Frame variant="banner" tone={tone} seed={seed} caption={dismissed ? '横幅已收起，事件仍在时间线中追踪。' : '横幅只打断一次，详情必须能被展开。'}>
      {dismissed ? (
        <div className={styles.bannerGone}>
          <span>「统一支付回调延迟」横幅已忽略</span>
          <button type="button" className={styles.actionGhost} onClick={() => setDismissed(false)}>恢复横幅</button>
        </div>
      ) : (
        <div className={styles.banner} data-open={open}>
          <div className={styles.bannerTop}>
            <span className={styles.bannerSev}>橙色预警</span>
            <span className={styles.bannerTitle}>统一支付回调延迟升高</span>
            <span className={styles.bannerMeta}>影响 3 个区 · 已持续 12 分钟</span>
          </div>
          {open ? (
            <div className={styles.bannerDetail}>
              <p>支付网关 16:17 起回调耗时从 120 ms 升至 680 ms，部分订单进入重试队列。已切换备用通道，预计 16:58 恢复。</p>
              <div className={styles.bannerStats}>
                <span>受影响订单 <b>214</b></span>
                <span>重试成功 <b>189</b></span>
                <span>待处理 <b>25</b></span>
              </div>
              <p className={styles.note}>负责人：支付平台组 / 林一 · 升级路径：二级响应</p>
            </div>
          ) : null}
          <div className={styles.bannerActions}>
            <button type="button" className={styles.action} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
              {open ? '收起详情' : '展开详情'}
            </button>
            <button type="button" className={styles.actionGhost} onClick={() => setDismissed(true)}>忽略横幅</button>
          </div>
        </div>
      )}
      <div className={styles.rowBetween}>
        <span className={styles.note}>横幅不阻塞操作，但会保留在事件流里。</span>
        <span className={styles.note}>事件 #E-2217</span>
      </div>
    </Frame>
  );
}

function TimelinePanel({ tone, seed }: { tone: string; seed: number }) {
  const events = [
    { time: '16:48', title: '恢复观察', state: 0, detail: '备用通道稳定运行 30 分钟，主通道仍保持只读，等待下一次巡检。' },
    { time: '16:42', title: '回滚网关配置', state: 0, detail: '撤销 16:05 的连接池参数调整，回调耗时回落到 180 ms。' },
    { time: '16:31', title: '定位到连接池耗尽', state: 1, detail: '峰值为 96%，与批量对账任务启动时间重合。已临时扩容 2 个实例。' },
    { time: '16:17', title: '支付回调延迟升高', state: 2, detail: '监控触发橙色预警，首次超过 500 ms 阈值，自动通知值班员。' },
    { time: '16:12', title: '例行巡检正常', state: 0, detail: '四项核心服务均在阈值内，最近一次合成监测耗时 41 ms。' },
  ];
  const [active, setActive] = useState(1);
  return (
    <Frame variant="timeline" tone={tone} seed={seed} caption="点按任一时间点展开处置记录，时间从上往下读。">
      <ol className={styles.timeline}>
        {events.map((event, index) => (
          <li key={event.time} className={styles.tlItem} data-open={active === index}>
            <span className={styles.tlRail} aria-hidden="true">
              <i data-state={event.state} />
            </span>
            <button
              type="button"
              className={styles.tlButton}
              aria-expanded={active === index}
              onClick={() => setActive(index)}
            >
              <span className={styles.tlTime}>{event.time}</span>
              <span className={styles.tlTitle}>{event.title}</span>
              <span className={styles.tlState} data-state={event.state}>{STATUS[event.state === 0 ? 0 : event.state === 1 ? 1 : 2].label}</span>
              {active === index ? <span className={styles.tlDetail}>{event.detail}</span> : null}
            </button>
          </li>
        ))}
      </ol>
    </Frame>
  );
}

function PulsePanel({ tone, seed, reduced }: { tone: string; seed: number; reduced: boolean }) {
  const [checking, setChecking] = useState(false);
  const [auto, setAuto] = useState(false);
  const [latency, setLatency] = useState(24);
  const [tick, setTick] = useState(0);
  const [last, setLast] = useState('16:52:08');
  useEffect(() => {
    if (!checking) return;
    const id = window.setTimeout(() => {
      const next = 18 + ((seed * 7 + tick * 13) % 40);
      setLatency(next);
      setChecking(false);
      setTick((t) => t + 1);
      setLast(new Date().toLocaleTimeString('zh-CN', { hour12: false }));
    }, 1200);
    return () => window.clearTimeout(id);
  }, [checking, seed, tick]);
  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => setChecking(true), 3200);
    return () => window.clearInterval(id);
  }, [auto]);
  return (
    <Frame variant="pulse" tone={tone} seed={seed} caption={reduced ? '已减少动态：脉冲改为静态环，检测逻辑不变。' : '检测时脉冲向外扩散，结果回到静止的中心。'}>
      <div className={styles.liveWrap}>
        <div className={styles.liveOrb} data-checking={checking} aria-hidden="true">
          <span className={styles.liveHalo} />
          <span className={styles.liveHalo2} />
          <span className={styles.liveCore} />
        </div>
        <div className={styles.liveText} aria-live="polite">
          <span className={styles.dotKicker}>{checking ? '正在检测' : '运行中'}</span>
          <h3>{checking ? '正在探测 4 个入口…' : '全部核心服务可达'}</h3>
          <p>最近一次检测 {last} · 往返延迟 {latency} ms</p>
          <div className={styles.liveStats}>
            <span>可用率 <b>99.98%</b></span>
            <span>P95 <b>{latency + 26} ms</b></span>
            <span>重试 <b>1</b></span>
          </div>
        </div>
      </div>
      <div className={styles.rowBetween}>
        <span className={styles.note}>{auto ? '自动轮询已开启 · 每 3.2 秒' : '手动检测不会改变线上状态。'}</span>
        <span className={styles.actions}>
          <button type="button" className={styles.action} disabled={checking} onClick={() => setChecking(true)}>
            {checking ? '检测中…' : '立即检测'}
          </button>
          <button type="button" className={styles.actionGhost} aria-pressed={auto} onClick={() => setAuto((v) => !v)}>
            {auto ? '停止轮询' : '自动轮询'}
          </button>
        </span>
      </div>
    </Frame>
  );
}

export default function Status({ variant, tone, reduced, seed }: CraftedProps) {
  if (variant === 'dot') return <DotPanel tone={tone} seed={seed} />;
  if (variant === 'banner') return <BannerPanel tone={tone} seed={seed} />;
  if (variant === 'timeline') return <TimelinePanel tone={tone} seed={seed} />;
  if (variant === 'pulse') return <PulsePanel tone={tone} seed={seed} reduced={reduced} />;
  return <BadgePanel tone={tone} seed={seed} />;
}
