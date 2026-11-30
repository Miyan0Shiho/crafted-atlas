import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Check, Copy, Cpu, Folder, Palette, Settings, Sparkles } from 'lucide-react';
import { gradientCoverUrl } from '../vendor/motif/ui/motif/gradient-cover';
import { Message, MessageContent } from '../vendor/motif/ui/motif/message';
import { starterGraph } from '../vendor/motif/ui/motif/generation-canvas-graph';
import { useMessageFocus } from '../vendor/motif/hooks/use-scroll-focus';

type Module = Record<string, any>;
type PreviewConfig = {
  props?: Record<string, unknown>;
  children?: React.ReactNode;
  style?: React.CSSProperties;
  dark?: boolean;
  render?: (Component: any) => React.ReactNode;
};
const action = 'rounded-lg border border-current/15 bg-white px-4 py-2 text-sm text-zinc-800 shadow-sm hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4';
const sampleLabel = <p className="mb-5 text-xs tracking-wide text-zinc-500">本地交互样例</p>;
const colors = { input: '#5b8b89', output: '#d39a65', tools: '#939bb7' };
const usage = [
  { key: 'input', label: '输入内容', value: 18200 },
  { key: 'output', label: '生成内容', value: 12600 },
  { key: 'tools', label: '工具结果', value: 8600 },
];
const models = [
  { id: 'sample-writer', name: '样例 Writer', provider: 'openai', thinking: { options: ['low', 'medium', 'high'], default: 'medium' } },
  { id: 'sample-reader', name: '样例 Reader', provider: 'anthropic', thinking: { options: ['low', 'high'], default: 'high' } },
  { id: 'sample-vision', name: '样例 Vision', provider: 'google' },
];
const image = (seed: string, palette: 'lagoon' | 'sunset' | 'dusk' = 'lagoon') => gradientCoverUrl({ seed, palette, pattern: 'waves' });
const papers = ['海边的观察', '有风的午后', '城市的节奏', '留白与光线'];
const story = '这是一个本地交互样例。先确定画面的视觉重心，再调整标题与图片之间的距离。保持段落的阅读顺序，让同一条内容在不同宽度下都容易找到。';

function Status({ children }: { children: React.ReactNode }) {
  return <p role="status" className="mt-4 min-h-5 text-sm text-emerald-700">{children}</p>;
}

// Deterministic three-second H.264 example; includes finite duration for the real seek strip.
const SAMPLE_VIDEO = 'data:video/mp4;base64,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';

function useSampleVideo() { return { url: SAMPLE_VIDEO, error: '' }; }

function VideoDemo({ m }: { m: Module }) {
  const { url, error } = useSampleVideo();
  return <div className="w-full max-w-xl">{sampleLabel}{url ? <m.VideoPreview src={url}><m.VideoPreviewScreen className="aspect-video w-full rounded-xl" loop playsInline poster={image('video-poster')}><m.VideoPreviewPlayOverlay /></m.VideoPreviewScreen><m.VideoPreviewFilmstrip label="拖动以定位本地视频"><m.VideoPreviewTime className="absolute bottom-1.5 right-1.5 rounded bg-black/60 px-2 py-1 text-xs text-white" /></m.VideoPreviewFilmstrip><div className="mt-3 flex items-center gap-3"><m.VideoPreviewPlayButton /><m.VideoPreviewTime /></div></m.VideoPreview> : <div className="grid aspect-video place-items-center rounded-xl bg-emerald-100 text-sm text-emerald-900">{error || '正在准备本地动态样例…'}</div>}</div>;
}

function VoiceDemo({ m }: { m: Module }) {
  const [recording, setRecording] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [receipt, setReceipt] = useState('');
  const recorder = {
    status: recording ? 'recording' : 'idle', error: null, startedAt,
    readLevel: () => .08 + (Math.sin(performance.now() / 133) + 1) * .10,
    start: () => { setStartedAt(Date.now()); setRecording(true); setReceipt(''); },
    cancel: () => { setRecording(false); setReceipt('已丢弃这段模拟录音'); },
    stop: () => { setRecording(false); setReceipt('已结束这段模拟录音，可再次开始'); },
  };
  return <div className="w-full max-w-lg">{sampleLabel}<div className="flex min-h-24 items-center rounded-2xl border border-zinc-200 bg-white p-5"><m.VoiceInput recorder={recorder} /></div><p className="mt-4 text-sm text-zinc-500">点击麦克风体验模拟音量、停止与丢弃。</p><Status>{receipt}</Status></div>;
}

function RailDemo({ m }: { m: Module }) {
  const scroller = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLElement | null)[]>([]);
  const focus = useMessageFocus(scroller, nodes);
  return <div className="flex h-80 w-full gap-6"><m.ScrollRail focus={focus} label="样例会话导航" items={papers.map((title, index) => ({ id: String(index), label: title, preview: <m.ScrollRailPreview title={title}>{story}</m.ScrollRailPreview> }))} onSelect={(index: number) => nodes.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'center' })} /><div ref={scroller} className="flex-1 overflow-y-auto pr-4">{papers.map((title, index) => <article key={title} ref={node => { nodes.current[index] = node; }} className="mb-16 pt-4"><p className="mb-4 text-xs text-zinc-400">问题 0{index + 1}</p><h3 className="mb-4 text-xl font-medium">{title}</h3><p className="leading-8 text-zinc-500">{story}</p><p className="mt-4 leading-8 text-zinc-500">{story}</p></article>)}</div></div>;
}

function PromptDemo({ m }: { m: Module }) {
  const [model, setModel] = useState(models[0].id);
  const [attachments, setAttachments] = useState([{ id: 'brief', name: '设计简报.pdf' }]);
  const [sent, setSent] = useState('');
  return <div className="w-full max-w-2xl">{sampleLabel}<m.PromptInput defaultValue="请帮我梳理这份设计简报。" onSubmit={(value: string) => setSent(`已收到样例输入：${value}`)}><m.PromptInputHeader>{attachments.map(({ id, ...file }) => <m.PromptInputAttachment key={id} {...file} onRemove={() => setAttachments(items => items.filter(item => item.id !== id))} />)}</m.PromptInputHeader><m.PromptInputTextarea placeholder="输入内容，Enter 发送样例" /><m.PromptInputFooter><m.PromptInputAttach onFiles={(files: File[]) => setAttachments(current => [...current, ...files.map((file, index) => ({ id: `${file.name}-${Date.now()}-${index}`, name: file.name }))])} /><m.ModelPicker models={models} value={model} onValueChange={setModel} /><m.PromptInputSubmit /></m.PromptInputFooter></m.PromptInput><Status>{sent}</Status></div>;
}

function ThinkingDemo({ m }: { m: Module }) {
  const full = '先检查内容层级。\n\n1. 标题需要一个稳定的阅读起点。\n2. 图片承担说明，保留主体的完整轮廓。\n3. 操作放在阅读结束的位置。\n\n样例推演完成，可以继续查看设计稿。';
  const [count, setCount] = useState(32);
  const [running, setRunning] = useState(true);
  const startedAt = useRef(Date.now() - 2000);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setCount(current => {
      if (current >= full.length) { setRunning(false); return current; }
      return Math.min(full.length, current + 4);
    }), 75);
    return () => clearInterval(timer);
  }, [running, full.length]);
  return <div className="w-full max-w-xl">{sampleLabel}<m.ThinkingBlock startedAt={startedAt.current} streaming={running} defaultOpen label="样例推演" doneLabel="样例完成">{full.slice(0, count)}</m.ThinkingBlock><button className={`${action} mt-5`} onClick={() => { setCount(0); startedAt.current = Date.now(); setRunning(true); }}>重新播放</button></div>;
}

function AgentDemo({ m }: { m: Module }) {
  const [turns, setTurns] = useState<any[]>([
    { id: 'user-initial', from: 'user', content: '帮我检查一下简报的阅读顺序。' },
    { id: 'assistant-initial', from: 'assistant', duration: 12, content: '建议先呈现项目目标，再展示核心视觉，最后给出下一步操作。这样读者能顺着同一条线索理解内容。', steps: [{ id: 'read-brief', name: 'read_file', summary: 'brief.md', input: 'brief.md', outcome: '24 行', result: '已读取目标、视觉素材与交付安排。', status: 'done' }] },
  ]);
  const [streaming, setStreaming] = useState(false);
  const [model, setModel] = useState(models[0].id);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const stop = () => { if (timer.current) clearTimeout(timer.current); setStreaming(false); setTurns(current => current.map(turn => turn.streaming ? { ...turn, streaming: false, content: '样例运行已停止。', steps: turn.steps?.map((step: any) => ({ ...step, status: 'done', outcome: '已停止' })) } : turn)); };
  const send = (text: string, files: any[]) => {
    const id = String(Date.now()); setStreaming(true);
    setTurns(current => [...current, { id: `u-${id}`, from: 'user', content: text, files }, { id: `a-${id}`, from: 'assistant', content: '', streaming: true, startedAt: Date.now(), steps: [{ id: `step-${id}`, name: 'read_file', status: 'running', summary: '整理样例输入', input: text }] }]);
    timer.current = setTimeout(() => { setStreaming(false); setTurns(current => current.map(turn => turn.id === `a-${id}` ? { ...turn, streaming: false, duration: 2, content: `已记录「${text}」。这是一段本地样例回复：先确定主要问题，再为每个问题安排一个明确的操作。`, steps: turn.steps.map((step: any) => ({ ...step, status: 'done', result: '本地样例处理完成。', outcome: '已完成' })) } : turn)); }, 2200);
  };
  return <div className="w-full">{sampleLabel}<div className="h-[530px] overflow-hidden rounded-2xl border border-zinc-200 bg-white"><m.AgentRun title="设计简报 · 样例会话" turns={turns} models={models} model={model} onModelChange={setModel} onSend={send} onStop={stop} streaming={streaming} onReset={() => { stop(); setTurns([]); }} usage={{ items: usage, limit: 128000 }} /></div></div>;
}

function CanvasDemo({ m }: { m: Module }) {
  const { url } = useSampleVideo();
  const initial = useMemo(() => starterGraph({ images: [{ prompt: '光线穿过海边的工作室', src: image('canvas-one') }, { prompt: '城市与流动的节奏', src: image('canvas-two', 'sunset') }] }), []);
  const catalogue = { providers: [{ id: 'local', name: '本地样例', icon: <Palette size={16} /> }], models: { image: [{ id: 'sample-image', name: '样例图像', provider: 'local' }], video: [{ id: 'sample-video', name: '样例视频', provider: 'local' }] } };
  const generate = async (job: any, signal: AbortSignal) => {
    await new Promise<void>((resolve, reject) => {
      const abort = () => { clearTimeout(timer); reject(new DOMException('样例已取消', 'AbortError')); };
      const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, 1300);
      if (signal.aborted) abort(); else signal.addEventListener('abort', abort, { once: true });
    });
    if (job.kind === 'video') {
      if (!url) throw new Error('本地视频样例尚在准备，请稍后重试');
      return { src: url };
    }
    return { src: image(`${job.prompt}-${job.seed}`, job.seed % 2 ? 'sunset' : 'lagoon') };
  };
  return <div className="w-full">{sampleLabel}<div className="h-[580px] w-full overflow-hidden rounded-2xl border border-zinc-200 bg-white"><m.GenerationCanvas initial={initial} catalogue={catalogue} generate={generate} /></div><p className="mt-3 text-xs text-zinc-500">可拖动、连线、选择画面与生成本地样例结果。</p></div>;
}

function BasicDemo({ name, m }: { name: string; m: Module }) {
  const [value, setValue] = useState(name === 'strength-slider' ? 'Medium' : name === 'resolution-picker' ? '2K' : name === 'duration-slider' ? '5' : '16:9');
  const [selected, setSelected] = useState(models[0].id);
  const [effort, setEffort] = useState('medium');
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(true);
  const [items, setItems] = useState(['请再检查一下移动端布局', '把调整后的结果导出为图片', '保留这次的配色方案']);
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(true);
  const [coverSeed, setCoverSeed] = useState(1);
  const after = image('compare-after');
  const before = image('compare-before', 'sunset');
  switch (name) {
    case 'activity-heatmap': {
      const data = Array.from({ length: 140 }, (_, index) => ({ date: new Date(Date.UTC(2026, 6, 1 + index)).toISOString().slice(0, 10), value: (index * 17 + index % 4 * 9) % 29 }));
      return <div className="w-full overflow-x-auto">{sampleLabel}<m.ActivityHeatmap data={data} weeks={22} end="2026-11-17" cellSize={14} gap={4} className="text-emerald-700" /></div>;
    }
    case 'agent-activity': return <div className="w-full">{sampleLabel}<m.AgentActivity running={on} duration={18} startedAt={Date.now() - 18000} defaultOpen><m.AgentActivityHeader><m.AgentActivityTitle label="整理样例材料" doneLabel="样例已完成" /></m.AgentActivityHeader><m.AgentActivityContent><ol className="space-y-4 py-3 text-sm text-zinc-500"><li>读取设计简报 · 24 行</li><li>核对素材尺寸 · 6 张图片</li><li>汇总调整建议 · 3 项</li></ol></m.AgentActivityContent></m.AgentActivity><button className={`${action} mt-5`} onClick={() => setOn(current => !current)}>{on ? '完成样例运行' : '重新开始'}</button></div>;
    case 'approval-card': return <div className="w-full">{sampleLabel}{!submitted ? <m.ApprovalCard onApprove={() => { setSubmitted(true); setMessage('已批准这项样例操作'); }} onReject={(reason?: string) => { setSubmitted(true); setMessage(`已拒绝这项样例操作${reason ? `：${reason}` : ''}`); }}>样例工具准备将 <code>draft-poster.png</code> 导出到本地作品集。是否继续？</m.ApprovalCard> : <><Status>{message}</Status><button className={`${action} mt-4`} onClick={() => setSubmitted(false)}>再次查看审批</button></>}</div>;
    case 'attachment': return <div className="w-full">{sampleLabel}<div className="flex flex-wrap gap-6">{!submitted && <m.Attachment name="封面方案.png" src={after} onRemove={() => setSubmitted(true)} />}<m.Attachment name="设计简报.pdf" progress={72} /><m.Attachment name="参考资料.zip" status="error" /></div>{submitted && <button className={`${action} mt-5`} onClick={() => setSubmitted(false)}>恢复封面附件</button>}</div>;
    case 'breakdown': return <div className="w-full">{sampleLabel}<m.Breakdown colors={colors} items={usage} formatValue={(n: number) => `${(n / 1000).toFixed(1)}K`}><div className="space-y-5"><m.BreakdownBar label="样例使用量分布" /><m.BreakdownLegend /></div></m.Breakdown></div>;
    case 'context-usage': return <div className="w-full">{sampleLabel}<m.ContextUsage items={usage} limit={64000} colors={colors}><div className="mb-5 flex items-center gap-4"><m.ContextUsageRing showPercent /><m.ContextUsageSummary /></div><m.ContextUsageBar /><div className="mt-5"><m.ContextUsageLegend /></div></m.ContextUsage></div>;
    case 'compare-slider': return <m.CompareSlider className="aspect-[4/3] w-full max-w-lg overflow-hidden rounded-xl"><m.CompareSliderAfter><img src={after} alt="冷色封面样例" className="size-full object-cover" /><m.CompareSliderLabel>冷色方案</m.CompareSliderLabel></m.CompareSliderAfter><m.CompareSliderBefore><img src={before} alt="暖色封面样例" className="size-full object-cover" /><m.CompareSliderLabel>暖色方案</m.CompareSliderLabel></m.CompareSliderBefore><m.CompareSliderHandle label="拖动比较两种封面" /></m.CompareSlider>;
    case 'conversation': return <div className="w-full">{sampleLabel}<m.Conversation className="h-80 rounded-xl border border-zinc-200 bg-white"><m.ConversationContent className="gap-7 p-5">{Array.from({ length: 8 }, (_, index) => <Message key={index} from={index % 2 ? 'assistant' : 'user'}><MessageContent>{index % 2 ? story : `第 ${Math.floor(index / 2) + 1} 个问题：怎样让画面更容易阅读？`}</MessageContent></Message>)}</m.ConversationContent><m.ConversationScrollButton /></m.Conversation></div>;
    case 'cover-fan': return <div className="w-full"><m.CoverFan label="选择一幅样例封面" items={papers.map((title, i) => ({ id: String(i), title, src: image(title, i % 2 ? 'sunset' : 'lagoon') }))} onSelect={(item: any) => setMessage(`已选择「${item.title}」`)} /><Status>{message}</Status></div>;
    case 'date-range': return <div>{sampleLabel}<m.DateRange defaultValue={{ from: new Date(2026, 10, 1), to: new Date(2026, 10, 20) }} onValueChange={(range: any) => setMessage(`${range.from.toLocaleDateString()} ~ ${range.to.toLocaleDateString()}`)}><m.DateRangeTrigger /><m.DateRangeContent><m.DateRangeCalendar /><m.DateRangeFooter><m.DateRangeShortcuts /><m.DateRangeConfirm /></m.DateRangeFooter></m.DateRangeContent></m.DateRange><Status>{message}</Status></div>;
    case 'diff': return <div className="w-full">{sampleLabel}<m.Diff file="poster.css" before={'.poster {\n  padding: 16px;\n  line-height: 1.2;\n  color: #222;\n}\n'} after={'.poster {\n  padding: 24px;\n  line-height: 1.6;\n  color: #222;\n  max-width: 720px;\n}\n'}><m.DiffHeader><m.DiffFile /><m.DiffStat /></m.DiffHeader><m.DiffContent /></m.Diff></div>;
    case 'duration-slider': return <div className="w-full max-w-sm"><p className="mb-5 text-sm text-zinc-500">样例片段时长</p><m.DurationSlider aria-label="片段时长" min={1} max={15} value={value} onCommit={setValue} /><Status>{value} 秒</Status></div>;
    case 'flow-edge': return <div className="w-full"><div className="flex items-center gap-3"><div className="rounded-xl border border-zinc-300 bg-white px-5 py-4 text-sm">输入</div><m.FlowEdge active={on} className="h-28 flex-1 text-emerald-600" /><div className="rounded-xl border border-zinc-300 bg-white px-5 py-4 text-sm">结果</div></div><button className={action} onClick={() => setOn(current => !current)}>{on ? '暂停流动' : '继续流动'}</button></div>;
    case 'generation-overlay': return <div className="w-full max-w-md">{sampleLabel}<m.GenerationOverlay id="sample-cover" seed={coverSeed} pending={pending} mediaSrc={pending ? undefined : after} prompt="海边工作室的光线" className="aspect-[4/3] w-full overflow-hidden rounded-2xl">{!pending && <img src={after} alt="本地封面样例" className="h-full w-full object-cover" />}</m.GenerationOverlay><button className={`${action} mt-5`} onClick={() => { setPending(current => !current); setCoverSeed(seed => seed + 1); }}>{pending ? '显示样例结果' : '重新生成样例'}</button></div>;
    case 'gradient-cover': return <div className="w-full"><div className="grid grid-cols-3 gap-4">{['lagoon', 'sunset', 'dusk'].map((palette, i) => <m.GradientCover key={palette} seed={`cover-${coverSeed}-${i}`} palette={palette} pattern={i === 1 ? 'petals' : 'waves'} className="aspect-[3/4] overflow-hidden rounded-xl"><m.GradientCoverTitle>{papers[i]}</m.GradientCoverTitle></m.GradientCover>)}</div><button className={`${action} mt-5`} onClick={() => setCoverSeed(seed => seed + 1)}>换一组封面</button></div>;
    case 'loading-state': return <m.LoadingState><m.LoadingStateMark /><m.LoadingStateLabel>正在整理样例</m.LoadingStateLabel><m.LoadingStateClock /></m.LoadingState>;
    case 'message': return <div className="w-full space-y-7">{sampleLabel}<m.Message from="user"><m.MessageContent>这份简报还有哪里可以改进？</m.MessageContent></m.Message><m.Message from="assistant"><m.MessageContent><p>{story}</p><m.MessageActions><button className="flex items-center gap-1 rounded p-2 text-xs text-zinc-500" onClick={async () => { await navigator.clipboard.writeText(story); setMessage('样例内容已复制'); }}><Copy size={14} />复制</button><button className="rounded p-2 text-xs text-zinc-500" onClick={() => setMessage('已记下这条样例反馈')}>有帮助</button></m.MessageActions></m.MessageContent></m.Message><Status>{message}</Status></div>;
    case 'model-menu': return <div>{sampleLabel}<m.ModelMenu models={models} value={selected} onValueChange={setSelected} effort={effort} onEffortChange={setEffort}><m.ModelMenuTrigger /><m.ModelMenuContent><m.ModelMenuModels /><m.ModelMenuEffort /></m.ModelMenuContent></m.ModelMenu><Status>{models.find(model => model.id === selected)?.name} · {effort}</Status></div>;
    case 'model-select': return <div>{sampleLabel}<m.ModelSelect models={models.map((model, i) => ({ ...model, description: ['写作与布局样例', '文档阅读样例', '视觉理解样例'][i], recommended: i === 0 }))} providers={[{ id: 'openai', name: 'OpenAI' }, { id: 'anthropic', name: 'Anthropic' }, { id: 'google', name: 'Google' }]} value={selected} onValueChange={setSelected}><m.ModelSelectTrigger /><m.ModelSelectContent><m.ModelSelectSearch /><div className="flex min-h-0 flex-1"><m.ModelSelectIndex /><m.ModelSelectList /></div></m.ModelSelectContent></m.ModelSelect><Status>{models.find(model => model.id === selected)?.name}</Status></div>;
    case 'provider-logo': return <div className="grid grid-cols-4 gap-8 sm:grid-cols-6">{Object.keys(m.PROVIDER_NAMES).map(provider => <div className="flex flex-col items-center gap-3" key={provider}><m.ProviderLogo provider={provider} className="size-9" /><span className="text-center text-[11px] text-zinc-500">{m.PROVIDER_NAMES[provider]}</span></div>)}</div>;
    case 'question-card': return <div className="w-full">{sampleLabel}<m.QuestionCard status={submitted ? 'answered' : 'pending'} questions={[{ id: 'tone', title: '希望这幅封面带来什么感受？', options: [{ value: 'quiet', label: '安静、留白充足' }, { value: 'lively', label: '活泼、节奏明显' }, { value: 'warm', label: '温暖、自然' }] }, { id: 'place', title: '主要会展示在哪里？', options: [{ value: 'web', label: '网页首屏' }, { value: 'paper', label: '印刷海报' }] }]} onSubmit={() => setSubmitted(true)} onDismiss={() => { setSubmitted(true); setMessage('已跳过这轮样例问题'); }} result="样例选择已保存" />{submitted && <button className={`${action} mt-4`} onClick={() => { setSubmitted(false); setMessage(''); }}>重新选择</button>}<Status>{message}</Status></div>;
    case 'queue': return <div className="w-full">{sampleLabel}<m.Queue><m.QueueHeader>{items.length} 条样例消息排队中</m.QueueHeader><m.QueueList>{items.map((item, i) => <m.QueueItem key={item}><m.QueueItemMarker /><m.QueueItemText>{item}</m.QueueItemText><m.QueueItemSendNow aria-label={`立即发送第 ${i + 1} 条`} onClick={() => { setItems(current => current.filter(text => text !== item)); setMessage(`已发送样例：${item}`); }} /><m.QueueItemRemove onClick={() => setItems(current => current.filter(text => text !== item))} /></m.QueueItem>)}</m.QueueList></m.Queue><Status>{message}</Status>{!items.length && <button className={action} onClick={() => setItems(['请再检查一下移动端布局', '把调整后的结果导出为图片', '保留这次的配色方案'])}>重置样例队列</button>}</div>;
    case 'ratio-picker': return <div className="w-full max-w-sm"><p className="mb-4 text-sm text-zinc-500">画面比例</p><m.RatioPicker aria-label="画面比例" value={value} onChange={setValue} /><Status>{value}</Status></div>;
    case 'resolution-picker': return <div className="w-full max-w-sm"><p className="mb-4 text-sm text-zinc-500">输出尺寸</p><m.ResolutionPicker aria-label="输出尺寸" value={value} onChange={setValue} /><Status>{value}</Status></div>;
    case 'settings-dialog': return <div><button className={`${action} flex items-center gap-2`} onClick={() => setOpen(true)}><Settings size={16} />打开样例设置</button><m.SettingsDialog title="样例设置" description="这些选项仅保存在当前预览中" open={open} onOpenChange={setOpen} nav={[{ items: [{ id: 'workspace', label: '工作空间', icon: Folder }, { id: 'appearance', label: '显示', icon: Palette }] }, { label: '偏好', items: [{ id: 'models', label: '模型', icon: Cpu }, { id: 'notifications', label: '通知', icon: Bell }] }]}>{(id: string) => <m.SettingsSection label={id === 'appearance' ? '外观' : id === 'models' ? '样例模型' : id === 'notifications' ? '消息提醒' : '工作空间'}><m.SettingsRow title={id === 'models' ? '默认模型' : '启用此偏好'} description="改变选项可立即看到当前样例状态。"><label className="flex items-center gap-2 text-sm"><input aria-label="启用样例偏好" type="checkbox" checked={on} onChange={event => setOn(event.target.checked)} />{on ? '已开启' : '已关闭'}</label></m.SettingsRow><m.SettingsRow title="名称"><input aria-label="样例空间名称" className="w-36 rounded border border-zinc-300 px-2 py-1 text-sm" defaultValue="我的设计工作室" /></m.SettingsRow></m.SettingsSection>}</m.SettingsDialog></div>;
    case 'skill-detail': return <div className="w-full max-w-sm"><m.SkillCard title="封面设计助手 · 样例" cover={after} description="查看说明、样例文件与封面结果" onOpen={() => setOpen(true)} /><m.SkillDetailDialog title="封面设计助手 · 样例" open={open} onOpenChange={setOpen} cover={after} description="把内容的阅读顺序与画面层级整理清楚。" author={{ name: '样例工作室' }} tags={['版式', '封面', '示例']} files={[{ path: '说明.md' }, { path: '样例.css' }]} folder="cover-sample" renderPreview={(file: any) => <m.SkillCode language={file.path.endsWith('.css') ? 'css' : 'markdown'} code={file.path.endsWith('.css') ? '.cover {\n  display: grid;\n  gap: 24px;\n}' : '# 封面设计样例\n\n先确定阅读顺序，再安排图像与留白。'} />} prompts={['制作一幅安静的海边封面', '尝试更紧凑的标题布局']} results={[{ src: after, label: '冷色方案' }, { src: before, label: '暖色方案' }]} onTry={() => setMessage('已选择这项样例能力')} onPrompt={prompt => setMessage(`样例提示：${prompt}`)} /><Status>{message}</Status></div>;
    case 'source': return <div className="w-full">{sampleLabel}<m.SourceList>{[{ href: 'https://developer.mozilla.org/zh-CN/docs/Web/CSS', title: 'CSS 文档' }, { href: 'https://react.dev', title: 'React 文档' }, { href: 'https://www.w3.org/WAI/', title: '无障碍参考' }].map(source => <m.Source key={source.href} href={source.href} title={source.title} target="_blank" rel="noreferrer"><m.SourceMark src={false} /><m.SourceLabel>{source.title}</m.SourceLabel></m.Source>)}</m.SourceList></div>;
    case 'strength-slider': return <div className="w-full max-w-sm"><p className="mb-5 text-sm text-zinc-500">样例变化强度</p><m.StrengthSlider aria-label="变化强度" value={value} onChange={setValue} /><Status>{value}</Status></div>;
    case 'tool-call': return <div className="w-full">{sampleLabel}<m.ToolCall status={on ? 'done' : 'running'} defaultOpen><m.ToolCallHeader><m.ToolCallStatus /><m.ToolCallName>read_file</m.ToolCallName><m.ToolCallSummary>design-brief.md</m.ToolCallSummary></m.ToolCallHeader><m.ToolCallContent><m.ToolCallSection title="样例输入"><code>read_file("design-brief.md")</code></m.ToolCallSection><m.ToolCallSection title="样例结果"><p className="whitespace-pre-wrap">标题：海边工作室\n画面比例：16:9\n交付：网页封面与海报</p></m.ToolCallSection></m.ToolCallContent></m.ToolCall><button className={`${action} mt-4`} onClick={() => setOn(current => !current)}>{on ? '重播运行状态' : '标记样例完成'}</button></div>;
    default: throw new Error(`Motif 缺少专用预览：${name}`);
  }
}

export function getMotifConfig(name: string, m: Module): PreviewConfig {
  const common: PreviewConfig = { style: { width: 'min(720px, 100%)', minHeight: 280, display: 'grid', placeItems: 'center' } };
  switch (name) {
    case 'agent-run': return { ...common, style: { width: '100%', minHeight: 560 }, render: () => <AgentDemo m={m} /> };
    case 'generation-canvas': return { ...common, style: { width: '100%', minHeight: 640 }, render: () => <CanvasDemo m={m} /> };
    case 'video-preview': return { ...common, render: () => <VideoDemo m={m} /> };
    case 'voice-input': return { ...common, render: () => <VoiceDemo m={m} /> };
    case 'scroll-rail': return { ...common, render: () => <RailDemo m={m} /> };
    case 'prompt-input': return { ...common, render: () => <PromptDemo m={m} /> };
    case 'thinking-block': return { ...common, render: () => <ThinkingDemo m={m} /> };
    default: return { ...common, render: () => <BasicDemo name={name} m={m} /> };
  }
}
