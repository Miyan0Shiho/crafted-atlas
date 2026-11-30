import React, { useEffect, useRef, useState } from 'react';
import { AlignCenter, AlignLeft, AlignRight, Bell, Bold, Check, Copy, Download, File, Folder, Home, Image as ImageIcon, Italic, Mail, MousePointer2, PanelLeft, Plus, Search, Settings, Shapes, Sparkles, Type, Underline } from 'lucide-react';
import { Button } from '../shared/ui/button';
import { Input } from '../shared/ui/input';

type Module = Record<string, any>;
type PreviewConfig = { props?: Record<string, any>; children?: React.ReactNode; style?: React.CSSProperties; dark?: boolean; exportName?: string; render?: (Component: any) => React.ReactNode };
const image = (index = 1) => `/samples/landscape-${index % 6 + 1}.svg`;
const portrait = '/samples/portrait.svg';
const labels = ['设计探索', '原型制作', '细节打磨'];
const copy = '从一个清楚的阅读起点出发，用节奏、留白与轻微动效引导视线。';
const options = labels.map((label, i) => ({ label, value: String(i) }));
const formWidth = 'w-full max-w-sm';
const buttonClass = 'rounded-lg border border-border bg-background px-4 py-2 text-sm shadow-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring';
function Status({ children }: { children: React.ReactNode }) { return <p role="status" className="mt-4 min-h-5 text-sm text-emerald-700 dark:text-emerald-300">{children}</p>; }
function SampleDocument() { return <div className="space-y-3 text-sm"><p className="font-medium">下周的设计安排</p><p className="leading-7 text-muted-foreground">{copy}</p><ul className="list-disc space-y-2 pl-5"><li>完成三个方向的视觉探索</li><li>检查移动端的阅读顺序</li><li>整理可分享的交付文件</li></ul></div>; }

function PrimitiveDemo({ name, m, C }: { name: string; m: Module; C: any }) {
  const [value, setValue] = useState('0');
  const [number, setNumber] = useState(42);
  const [enabled, setEnabled] = useState(true);
  const [selected, setSelected] = useState(['motion']);
  const [receipt, setReceipt] = useState('');
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const menuItems = [
    { key: 'copy', label: '复制设计描述', icon: <Copy />, shortcut: '⌘ C', onSelect: () => setReceipt('已选择复制设计描述') },
    { key: 'export', label: '导出', icon: <Download />, children: [{ key: 'png', label: '导出为 PNG', onSelect: () => setReceipt('已选择导出 PNG 样例') }, { key: 'svg', label: '导出为 SVG', onSelect: () => setReceipt('已选择导出 SVG 样例') }] },
    { key: 'archive', label: '移到归档', separator: true, onSelect: () => setReceipt('样例已移到归档') },
  ];
  let control: React.ReactNode;
  switch (name) {
    case 'accordion': control = <C defaultValue={['0']} className="w-full max-w-lg">{labels.map((label, i) => <m.AccordionItem key={label} value={String(i)}><m.AccordionHeader><m.AccordionTrigger>{label}</m.AccordionTrigger></m.AccordionHeader><m.AccordionPanel><p className="pb-3 leading-7 text-muted-foreground">{copy}</p></m.AccordionPanel></m.AccordionItem>)}</C>; break;
    case 'collapsible': control = <C defaultOpen className="w-full max-w-md"><m.CollapsibleTrigger>展开项目文件</m.CollapsibleTrigger><m.CollapsiblePanel><div className="space-y-3 p-4 text-sm">{['brief.md', 'cover.fig', 'prototype.tsx'].map(file => <div key={file} className="flex gap-3"><File size={16} />{file}</div>)}</div></m.CollapsiblePanel></C>; break;
    case 'tabs': control = <C value={value} onValueChange={setValue} className="w-full max-w-lg"><m.TabsList variant="segment">{labels.map((label, i) => <m.TabsTab key={label} value={String(i)}>{label}</m.TabsTab>)}<m.TabsIndicator /></m.TabsList>{labels.map((label, i) => <m.TabsPanel key={label} value={String(i)} className="px-2 py-6"><h3 className="mb-3 text-xl font-medium">{label}</h3><p className="text-sm leading-7 text-muted-foreground">{copy}</p></m.TabsPanel>)}</C>; break;
    case 'avatar': control = <m.AvatarGroup max={3} size="lg" aria-label="项目成员">{['小林', '阿青', 'Mia', 'Tom', 'Ada'].map((name, i) => <C key={name} alt={name} fallback={name.slice(0, 1)} src={i % 2 ? portrait : image(i)} status={i === 0 ? 'online' : undefined} />)}</m.AvatarGroup>; break;
    case 'checkbox': control = <label className="flex cursor-pointer items-center gap-3"><C checked={enabled} onCheckedChange={setEnabled} aria-label="接收项目更新" /><span className="text-sm">接收项目更新</span></label>; break;
    case 'checkbox-group': control = <C value={selected} onValueChange={setSelected} allValues={['motion', 'layout', 'color']} className="space-y-3"><m.CheckboxGroupItem parent>选择全部方向</m.CheckboxGroupItem>{['motion', 'layout', 'color'].map((item, i) => <m.CheckboxGroupItem key={item} value={item}>{['动效', '排版', '配色'][i]}</m.CheckboxGroupItem>)}</C>; break;
    case 'radio-group': control = <C value={value} onValueChange={setValue} aria-label="选择设计阶段">{labels.map((label, i) => <m.Radio key={label} value={String(i)}>{label}</m.Radio>)}</C>; break;
    case 'switch': control = <label className="flex cursor-pointer items-center gap-3"><C checked={enabled} onCheckedChange={setEnabled} aria-label="开启动态预览" /><span className="text-sm">动态预览：{enabled ? '已开启' : '已关闭'}</span></label>; break;
    case 'toggle': control = <C pressed={enabled} onPressedChange={setEnabled} aria-label="加粗"><Bold size={16} />加粗</C>; break;
    case 'toggle-group': control = <C type="single" value={[value]} onValueChange={(next: string[]) => setValue(next[0] ?? '0')} aria-label="文本对齐">{[AlignLeft, AlignCenter, AlignRight].map((Icon, i) => <m.ToggleGroupItem key={i} value={String(i)} aria-label={['左对齐', '居中', '右对齐'][i]}><Icon size={17} /></m.ToggleGroupItem>)}</C>; break;
    case 'select': case 'combobox': control = <C aria-label="选择设计阶段" options={options} value={value} onValueChange={setValue} placeholder="选择设计阶段" className="w-64" />; break;
    case 'slider': control = <div className={formWidth}><div className="mb-5 flex justify-between text-sm"><span>动画强度</span><output>{number}%</output></div><C value={number} onValueChange={setNumber} min={0} max={100} aria-label="动画强度" /></div>; break;
    case 'progress': case 'meter': control = <div className={`${formWidth} space-y-5`}><C value={number} max={100} label={name === 'progress' ? '项目完成度' : '已用空间'} showValue /><div className="flex gap-3"><Button variant="outline" size="sm" onClick={() => setNumber(n => Math.max(0, n - 10))}>减少</Button><Button variant="outline" size="sm" onClick={() => setNumber(n => Math.min(100, n + 10))}>增加</Button></div></div>; break;
    case 'number-field': control = <C label="导出数量" value={number} onValueChange={(next: number | null) => setNumber(next ?? 0)} min={0} max={100} className="w-64" />; break;
    case 'duration-picker': control = <C label="动画时长" value={number} onValueChange={setNumber} min={0} max={3599} />; break;
    case 'scrubber': control = <C label="字距" value={number} onValueChange={setNumber} min={0} max={100} />; break;
    case 'otp-field': control = <C length={6} label="输入六位样例验证码" value={receipt} onValueChange={setReceipt} />; break;
    case 'otp-slots': control = <C maxLength={6} value={receipt} onChange={setReceipt} onComplete={(code: string) => setReceipt(code)} />; break;
    case 'input': case 'float-input': control = <div className={`${formWidth} space-y-3`}><label htmlFor="smooth-email" className="text-sm font-medium">邮箱</label><C id="smooth-email" type="email" label="邮箱" placeholder="hello@example.com" onChange={(event: React.ChangeEvent<HTMLInputElement>) => setReceipt(event.target.value)} /><p className="text-xs text-muted-foreground">可输入内容并查看聚焦状态。</p></div>; break;
    case 'textarea': control = <div className={formWidth}><label htmlFor="smooth-note" className="mb-3 block text-sm font-medium">项目备注</label><C id="smooth-note" placeholder="写下下一轮要调整的细节…" defaultValue={copy} rows={5} /></div>; break;
    case 'input-group': control = <div className={`${formWidth} space-y-4`}><C><m.InputGroupAddon><Search size={16} /></m.InputGroupAddon><Input placeholder="搜索组件" aria-label="搜索组件" /><m.InputGroupAddon align="end"><m.InputGroupText>⌘ K</m.InputGroupText></m.InputGroupAddon></C><C><m.InputGroupAddon><m.InputGroupText>https://</m.InputGroupText></m.InputGroupAddon><Input aria-label="作品集地址" placeholder="portfolio.example" /></C></div>; break;
    case 'field': control = <C className={formWidth} name="email"><m.FieldLabel>邮箱</m.FieldLabel><m.FieldControl type="email" placeholder="hello@example.com" required /><m.FieldDescription>用于接收这次设计的更新。</m.FieldDescription><m.FieldError>请填写有效邮箱。</m.FieldError></C>; break;
    case 'form': control = <C className={`${formWidth} space-y-5`} errors={errors} onFormSubmit={(event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); const email = String(new FormData(event.currentTarget).get('email') ?? ''); if (!email.includes('@')) { setErrors({ email: '请输入有效邮箱地址。' }); setReceipt(''); } else { setErrors({}); setReceipt('已收到本地样例表单。'); } }} noValidate><m.FormField name="email"><m.FormLabel>邮箱</m.FormLabel><m.FormControl><Input name="email" type="email" placeholder="hello@example.com" /></m.FormControl><m.FormDescription>提交后在本地展示结果。</m.FormDescription><m.FormMessage /></m.FormField><Button type="submit">提交样例</Button></C>; break;
    case 'dialog': control = <C title="分享设计稿" description="调整样例的分享设置，体验弹层的打开、关闭与焦点恢复。" trigger={<Button>打开对话框</Button>} footer={<m.DialogClose className={buttonClass} onClick={() => setReceipt('已保存样例设置')}>保存设置</m.DialogClose>}><label className="space-y-2 text-sm"><span>设计稿名称</span><Input defaultValue="海边的工作室" /></label></C>; break;
    case 'drawer': control = <C title="项目详情" description="可通过按钮、Esc 或向下拖动关闭。" side="bottom" trigger={<Button>打开抽屉</Button>} footer={<m.DrawerClose className={buttonClass}>完成</m.DrawerClose>}><div className="mx-auto w-full max-w-lg p-5"><SampleDocument /></div></C>; break;
    case 'popover': control = <C trigger={<Button variant="outline">调整导出设置</Button>}><div className="space-y-4"><h3 className="font-medium">导出设置</h3><label className="block space-y-2 text-sm"><span>文件名称</span><Input defaultValue="design-preview" /></label><m.PopoverClose className={buttonClass}>确定</m.PopoverClose></div></C>; break;
    case 'preview-card': control = <C trigger={<a href="#preview-profile" onClick={event => event.preventDefault()} className="text-sm underline underline-offset-4">悬停查看设计师资料</a>}><div className="flex gap-4"><img src={portrait} alt="样例头像" className="size-12 rounded-full" /><div><h3 className="font-medium">阿青 · 视觉设计</h3><p className="mt-2 text-sm text-muted-foreground">关注动效与信息排版。</p></div></div></C>; break;
    case 'tooltip': control = <C content="复制当前设计描述" delay={100}><Button variant="outline" aria-label="复制设计描述"><Copy size={16} />悬停或聚焦</Button></C>; break;
    case 'dropdown-menu': control = <C items={menuItems}><Button variant="outline">项目操作</Button></C>; break;
    case 'context-menu': control = <C items={menuItems}><div tabIndex={0} className="grid h-44 w-full max-w-sm place-items-center rounded-xl border-2 border-dashed border-border text-center text-sm text-muted-foreground">在此处点按鼠标右键<br />或使用键盘菜单键</div></C>; break;
    case 'command': control = <C className="w-full max-w-md rounded-xl border"><m.CommandInput placeholder="搜索一个操作…" /><m.CommandList><m.CommandEmpty>没有找到操作。</m.CommandEmpty><m.CommandGroup heading="项目操作">{menuItems.map(item => <m.CommandItem key={item.key} value={item.label} onSelect={() => setReceipt(`已选择：${item.label}`)}>{item.icon}{item.label}</m.CommandItem>)}</m.CommandGroup></m.CommandList></C>; break;
    case 'menubar': control = <C>{['文件', '编辑', '视图'].map(label => <m.MenubarMenu key={label}><m.MenubarTrigger>{label}</m.MenubarTrigger><m.MenubarContent>{['新建项目', '复制', '导出'].map(action => <m.MenubarItem key={action} onClick={() => setReceipt(`已选择：${label} / ${action}`)}>{action}</m.MenubarItem>)}</m.MenubarContent></m.MenubarMenu>)}</C>; break;
    case 'navigation-menu': control = <C><m.NavigationMenuList>{['作品', '资源'].map(label => <m.NavigationMenuItem key={label}><m.NavigationMenuTrigger>{label}</m.NavigationMenuTrigger><m.NavigationMenuContent><div className="grid min-w-64 gap-1">{labels.map(text => <m.NavigationMenuLink key={text} href="#navigation-demo" onClick={(event: React.MouseEvent) => { event.preventDefault(); setReceipt(`正在查看：${text}`); }}>{text}<p className="mt-1 text-xs text-muted-foreground">探索排版与动效的细节。</p></m.NavigationMenuLink>)}</div></m.NavigationMenuContent></m.NavigationMenuItem>)}</m.NavigationMenuList></C>; break;
    case 'toolbar': control = <C><m.ToolbarGroup>{[Bold, Italic, Underline].map((Icon, i) => <m.ToolbarButton key={i} aria-label={['加粗', '斜体', '下划线'][i]} onClick={() => setReceipt(`已选择${['加粗', '斜体', '下划线'][i]}`)}><Icon size={16} /></m.ToolbarButton>)}</m.ToolbarGroup><m.ToolbarSeparator /><m.ToolbarInput aria-label="字体大小" defaultValue="16" className="w-14" /><m.ToolbarButton onClick={() => setReceipt('已保存样例内容')}>保存</m.ToolbarButton></C>; break;
    case 'toast': control = <C><div className="flex flex-wrap gap-3"><Button onClick={() => m.toast.success('样例已保存', { description: '这条通知由 SmoothUI 的真实 Toast Manager 展示。' })}>成功通知</Button><Button variant="outline" onClick={() => m.toast.error('样例错误', { description: '可关闭通知，然后重新触发。' })}>错误通知</Button></div></C>; break;
    case 'scroll-area': control = <C className="h-72 w-full max-w-md rounded-xl border" scrollFade><div className="space-y-6 p-5">{Array.from({ length: 7 }, (_, i) => <section key={i}><h3 className="mb-2 font-medium">0{i + 1} · {labels[i % 3]}</h3><p className="text-sm leading-7 text-muted-foreground">{copy} {copy}</p></section>)}</div></C>; break;
    case 'sidebar': control = <m.SidebarProvider><div className="flex h-80 w-full max-w-xl overflow-hidden rounded-xl border"><C><m.SidebarHeader className="p-3"><m.SidebarTrigger aria-label="展开或折叠侧栏"><PanelLeft size={18} /></m.SidebarTrigger></m.SidebarHeader><m.SidebarContent><m.SidebarMenu>{[Home, Folder, Settings].map((Icon, i) => <m.SidebarMenuItem key={i}><m.SidebarMenuButton icon={<Icon size={18} />} active={value === String(i)} onClick={() => setValue(String(i))}><m.SidebarLabel>{['概览', '项目', '设置'][i]}</m.SidebarLabel></m.SidebarMenuButton></m.SidebarMenuItem>)}</m.SidebarMenu></m.SidebarContent><m.SidebarFooter className="p-3 text-xs text-muted-foreground"><m.SidebarLabel>本地工作空间</m.SidebarLabel></m.SidebarFooter></C><main className="flex-1 p-6"><h3 className="text-xl font-medium">{['概览', '项目', '设置'][Number(value)]}</h3><p className="mt-4 text-sm leading-7 text-muted-foreground">{copy}</p></main></div></m.SidebarProvider>; break;
    case 'fluid-hover-highlight': control = <FluidHighlightDemo C={C} />; break;
    default: return null;
  }
  return <div className="flex w-full flex-col items-center py-5">{control}<Status>{receipt}</Status></div>;
}

function FluidHighlightDemo({ C }: { C: any }) {
  const [rect, setRect] = useState<{ height: number; width: number; left: number; top: number } | null>(null);
  const [session, setSession] = useState(0);
  const [value, setValue] = useState('设计探索');
  return <div><div className="relative flex flex-wrap gap-1 rounded-xl border p-1" onMouseLeave={() => setRect(null)} onMouseEnter={() => setSession(value => value + 1)}><C rect={rect} session={session} className="pointer-events-none rounded-lg bg-muted" />{labels.map(label => <button key={label} className="relative z-10 rounded-lg px-4 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" onMouseEnter={event => { const node = event.currentTarget; setRect({ left: node.offsetLeft, top: node.offsetTop, width: node.offsetWidth, height: node.offsetHeight }); }} onFocus={event => { const node = event.currentTarget; setRect({ left: node.offsetLeft, top: node.offsetTop, width: node.offsetWidth, height: node.offsetHeight }); }} onClick={() => setValue(label)}>{label}</button>)}</div><Status>已选择：{value}</Status></div>;
}

function TransitionDemo({ C }: { C: any }) {
  const [index, setIndex] = useState(0);
  return <div className="w-full max-w-xl"><div className="relative h-72 w-full overflow-hidden rounded-2xl"><C transitionKey={index} className="size-full"><img src={image(index)} alt={`风景样例 ${index + 1}`} className="size-full object-cover" /></C></div><div className="mt-5 flex items-center justify-between gap-3"><span className="text-sm text-muted-foreground">画面 {index % 6 + 1} / 6</span><Button variant="outline" onClick={() => setIndex(i => i + 1)}>切换画面，播放过渡</Button></div></div>;
}

function StateDemo({ name, m, C }: { name: string; m: Module; C: any }) {
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState('0');
  const [enabled, setEnabled] = useState(false);
  const [text, setText] = useState('请帮我检查这份设计简报。');
  const [receipt, setReceipt] = useState('');
  const [selected, setSelected] = useState<number[]>([]);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('1.00');
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const complete = (message: string) => { setBusy(true); setReceipt('正在处理本地样例…'); timer.current = setTimeout(() => { setBusy(false); setReceipt(message); }, 900); };
  let control: React.ReactNode;
  switch (name) {
    case 'agent-avatar': control = <div className="flex flex-wrap items-center justify-center gap-8">{['atlas-studio', 'morning-light', 'quiet-motion'].map(seed => <div key={seed} className="space-y-4 text-center"><C seed={seed} size={96} animated /><p className="text-xs text-muted-foreground">{seed}</p></div>)}</div>; break;
    case 'ai-branch': control = <C branches={labels.map((label, i) => ({ id: `branch-${i}`, userMessage: '如何让页面更容易阅读？', aiResponse: `${label}：${copy}`, timestamp: new Date(2026, 10, 20, 14, i), isActive: i === index }))} onBranchSelect={(id: string) => { setIndex(Number(id.split('-')[1])); setReceipt(`已选择分支 ${id}`); }} className="w-full max-w-xl" />; break;
    case 'ai-approval': control = <C question="准备把这份设计稿导出到本地，使用哪个格式？" options={[{ id: 'png', label: 'PNG 图片' }, { id: 'svg', label: 'SVG 矢量图' }, { id: 'cancel', label: '暂不导出' }]} onDecide={(option: any) => setReceipt(`已选择：${option.label}`)}><p className="text-sm text-muted-foreground">样例只记录选择，不创建文件。</p></C>; break;
    case 'ai-diff': control = <C title="styles/layout.css" lines={[{ kind: 'context', content: '.hero {' }, { kind: 'remove', content: '  padding: 16px;' }, { kind: 'add', content: '  padding: 32px;' }, { kind: 'add', content: '  line-height: 1.6;' }, { kind: 'context', content: '}' }]} onAccept={() => setReceipt('已接受样例修改')} onReject={() => setReceipt('已拒绝样例修改')} />; break;
    case 'ai-input': control = <C onSubmit={(input: string) => setReceipt(`已收到：${input}`)} />; break;
    case 'ai-prompt-input': control = <C value={text} onValueChange={setText} state={busy ? 'streaming' : 'idle'} placeholder="输入问题…" onSubmit={(input: string) => complete(`已收到样例输入：${input}`)} onStop={() => { if (timer.current) clearTimeout(timer.current); setBusy(false); setReceipt('已停止本地样例'); }} />; break;
    case 'ai-message': control = <C from="assistant" avatar={<img src={portrait} alt="样例助手" className="size-8 rounded-full" />} timestamp="14:32" copyText={copy} onVote={(vote: string) => setReceipt(vote === 'up' ? '已记录赞同' : '已记录反馈')} onRetry={() => setReceipt('已请求重新生成本地样例')}>{copy}</C>; break;
    case 'ai-reasoning': control = <C defaultOpen isStreaming={busy} duration={8}><ol className="space-y-3 text-sm leading-7 text-muted-foreground"><li>1. 检查页面标题与主要操作。</li><li>2. 对比移动端和桌面端的阅读顺序。</li><li>3. 汇总三项可执行的调整。</li></ol></C>; break;
    case 'ai-artifact': control = <C title="设计说明.md" copyText={copy} preview={<SampleDocument />} code={<pre className="whitespace-pre-wrap text-sm">{`# 下周的设计安排\n\n${copy}`}</pre>} />; break;
    case 'ai-suggestions': control = <C label="接下来可以问" suggestions={labels.map((label, i) => ({ id: String(i), label: `${label}有哪些注意点？` }))} onSelect={(item: any) => setReceipt(`已选择：${item.label}`)} />; break;
    case 'ai-context-meter': control = <C used={32800} limit={128000} breakdown={[{ label: '对话', value: 18200 }, { label: '附件', value: 14600 }]} />; break;
    case 'ai-task-list': control = <C label="设计检查计划" tasks={[{ id: '1', label: '读取设计简报', status: 'done' }, { id: '2', label: '核对页面层级', status: 'running' }, { id: '3', label: '整理调整建议', status: 'pending' }]} />; break;
    case 'ai-tool-call': control = <C name="read_file" status="success" defaultOpen summary="24 行" args={<pre className="text-xs">{'{"path":"design-brief.md"}'}</pre>} result={<p className="text-sm">已读取目标、视觉素材与交付安排。</p>} />; break;
    case 'ai-orb-face': case 'siri-orb': case 'orb': control = <div className="space-y-7 text-center"><C size={name === 'siri-orb' ? '180px' : 180} state={enabled ? 'streaming' : 'idle'} amplitude={enabled ? .45 : .05} /><Button variant="outline" onClick={() => setEnabled(on => !on)}>{enabled ? '切换为空闲状态' : '切换为回应状态'}</Button></div>; break;
    case 'animated-file-upload': control = <C multiple maxSize={10 * 1024 * 1024} onFilesSelected={(files: File[]) => setReceipt(`已选择 ${files.length} 个本地文件：${files.map(file => file.name).join('、')}`)} />; break;
    case 'animated-stepper': control = <div className="w-full max-w-xl"><C steps={labels.map(label => ({ label }))} currentStep={index} onStepChange={setIndex} allowClickNavigation /><div className="mt-6 flex justify-between"><Button variant="outline" disabled={index === 0} onClick={() => setIndex(i => i - 1)}>上一步</Button><Button onClick={() => setIndex(i => (i + 1) % 3)}>{index === 2 ? '重新开始' : '下一步'}</Button></div></div>; break;
    case 'app-download-stack': control = <C apps={labels.map((name, i) => ({ id: i + 1, name, icon: '/samples/logo.svg' }))} title="选择工作应用" onDownload={(ids: number[]) => setReceipt(`已选择 ${ids.length} 个样例应用`)} />; break;
    case 'auth-form': control = <C mode={enabled ? 'sign-up' : 'sign-in'} onModeChange={(mode: string) => setEnabled(mode === 'sign-up')} status={busy ? 'loading' : 'idle'} onSubmit={(values: any) => complete(`已收到 ${values.email ?? '本地'} 的样例表单`)} />; break;
    case 'country-picker': control = <C countries={[{ code: 'CN', name: '中国', flag: '🇨🇳', continent: 'Asia' }, { code: 'JP', name: '日本', flag: '🇯🇵', continent: 'Asia' }, { code: 'FR', name: '法国', flag: '🇫🇷', continent: 'Europe' }]} value={value === '0' ? 'CN' : value} open={open} onOpenChange={setOpen} onValueChange={(code: string) => { setValue(code); setReceipt(`已选择：${code}`); }} />; break;
    case 'calendar': control = <C selected={new Date(2026, 10, 20)} onSelect={(date: Date) => setReceipt(date?.toLocaleDateString() ?? '')} />; break;
    case 'pagination': control = <C page={index + 1} totalPages={12} onPageChange={(page: number) => { setIndex(page - 1); setReceipt(`第 ${page} 页`); }} />; break;
    case 'text-morph': control = <div className="space-y-8 text-center"><C text={labels[index % 3]} className="text-4xl font-semibold tracking-tight" /><Button variant="outline" onClick={() => setIndex(i => i + 1)}>切换文字</Button></div>; break;
    case 'number-flow': case 'digit-roll': case 'price-flow': control = <div className="space-y-7 text-center"><C value={28 + index * 13} className="text-5xl font-medium" /><Button variant="outline" onClick={() => setIndex(i => i + 1)}>更新数值</Button></div>; break;
    case 'morph-icon': control = <div className="flex flex-wrap gap-4">{['sidebar', 'list', 'grid', 'menu', 'search', 'play'].map(variant => <button key={variant} className={`${buttonClass} p-4`} onClick={() => setEnabled(on => !on)} aria-label={`切换 ${variant}`}><C variant={variant} active={enabled} size={28} /></button>)}</div>; break;
    case 'morph-toggle': case 'music-toggle': control = <C onChange={(on: boolean) => setReceipt(on ? '已开启' : '已关闭')} />; break;
    case 'dynamic-island': control = <div className="space-y-8"><C view={['idle', 'timer', 'ring'][index % 3]} onViewChange={(view: string) => setReceipt(`当前状态：${view}`)} /><div className="flex gap-3">{['空闲', '计时', '响铃'].map((label, i) => <Button key={label} size="sm" variant="outline" onClick={() => setIndex(i)}>{label}</Button>)}</div></div>; break;
    case 'vector-editor-toolbar': control = <C tools={[{ id: 'select', label: '选择', icon: MousePointer2, shortcut: 'V' }, { id: 'shape', label: '形状', icon: Shapes, shortcut: 'R', items: [{ id: 'circle', label: '圆形', icon: Shapes, shortcut: 'O' }, { id: 'square', label: '矩形', icon: ImageIcon }] }, { id: 'text', label: '文字', icon: Type, shortcut: 'T' }]} activeTool={value === '0' ? 'select' : value} onToolChange={setValue} />; break;
    case 'interactive-image-selector': control = <C images={Array.from({ length: 6 }, (_, i) => ({ id: i + 1, src: image(i) }))} selectedImages={selected} onChange={setSelected} onShare={(ids: number[]) => setReceipt(`已选择分享 ${ids.length} 张样例图片`)} onDelete={(ids: number[]) => { setSelected([]); setReceipt(`已触发删除 ${ids.length} 张样例图片`); }} />; break;
    case 'product-card': control = <C image={image(2)} title="海边的观察 · 艺术微喷" price={129} originalPrice={159} currency="CNY" rating={4.8} badge="本地样例" onAddToCart={() => setReceipt('样例商品已加入购物袋')} onWishlist={() => setReceipt('样例商品已收藏')} />; break;
    case 'pinned-list': control = <C label="项目文件" items={['设计简报.md', '封面探索.fig', '动效原型.tsx', '交付清单.md'].map((title, i) => ({ id: String(i), title, meta: ['刚刚', '1 小时前', '昨天', '昨天'][i], icon: <File size={16} />, pinned: i === 0 }))} onPinnedChange={(ids: string[]) => setReceipt(`已置顶 ${ids.length} 个项目`)} />; break;
    case 'file-tree': control = <C items={[{ id: 'src', name: 'src', type: 'folder', children: [{ id: 'components', name: 'components', type: 'folder', children: [{ id: 'hero', name: 'Hero.tsx', type: 'file' }, { id: 'nav', name: 'Navigation.tsx', type: 'file' }] }, { id: 'app', name: 'App.tsx', type: 'file' }, { id: 'style', name: 'styles.css', type: 'file' }] }, { id: 'readme', name: 'README.md', type: 'file' }]} defaultExpanded={['src', 'components']} onSelectedChange={(id: string) => setReceipt(`已选择文件：${id}`)} />; break;
    case 'folder-reveal': control = <C label="设计探索" items={labels.map((label, i) => ({ id: String(i), content: <img src={image(i)} alt={label} className="size-full object-cover" /> }))} size={180} trigger="click" />; break;
    case 'social-hover-card': control = <C profile={{ id: 'sample-designer', name: '阿青', handle: '@qing.design', avatar: portrait, banner: image(2), bio: '用排版与动效讲清楚一个想法。', stats: [{ label: '作品', value: 28 }, { label: '关注者', value: '1.2K' }] }} following={enabled} onFollowChange={setEnabled} trigger={<Button variant="outline">悬停查看 @qing.design</Button>} />; break;
    case 'rich-popover': control = <C trigger={<Button variant="outline">查看项目说明</Button>} title="动效与阅读节奏" description={copy} icon={<Sparkles size={16} />} meta="样例教程 · 3 分钟" actionLabel="记录阅读" onActionClick={() => setReceipt('已记录阅读状态')} />; break;
    case 'gooey-popover': control = <C triggerLabel="打开有机形变弹层" side="bottom"><div className="p-4"><h3 className="mb-3 font-medium">下一个想法</h3><p className="text-sm leading-7 text-muted-foreground">{copy}</p><Button variant="outline" className="mt-4" onClick={() => setReceipt('已保留这个想法')}>保留想法</Button></div></C>; break;
    case 'swap-panel': control = <C amount={amount} onAmountChange={setAmount} from={enabled ? { name: '样例美元', symbol: 'USD', balance: 1000 } : { name: '样例欧元', symbol: 'EUR', balance: 800 }} to={enabled ? { name: '样例欧元', symbol: 'EUR' } : { name: '样例美元', symbol: 'USD' }} onFlip={() => setEnabled(on => !on)} status={busy ? 'loading' : 'idle'} onSubmit={() => complete('样例兑换已完成，不涉及真实资金。')} />; break;
    case 'image-generation-panel': control = <C images={Array.from({ length: 4 }, (_, i) => ({ id: String(i), src: image(i), alt: `风景探索 ${i + 1}` }))} status={busy ? 'generating' : 'ready'} prompt={text} onPromptChange={setText} onGenerate={(prompt: string) => complete(`已完成本地图片样例：${prompt}`)} onSelect={(item: any) => setReceipt(`已选择图片 ${item.id}`)} onCancel={() => { if (timer.current) clearTimeout(timer.current); setBusy(false); }} />; break;
    default: return null;
  }
  return <div className="w-full max-w-2xl py-4">{control}<Status>{receipt}</Status></div>;
}

const primitiveNames = new Set(['accordion','collapsible','tabs','avatar','checkbox','checkbox-group','radio-group','switch','toggle','toggle-group','select','combobox','slider','progress','meter','number-field','duration-picker','scrubber','otp-field','otp-slots','input','float-input','textarea','input-group','field','form','dialog','drawer','popover','preview-card','tooltip','dropdown-menu','context-menu','command','menubar','navigation-menu','toolbar','toast','scroll-area','sidebar','fluid-hover-highlight']);
const stateNames = new Set(['agent-avatar','ai-branch','ai-approval','ai-diff','ai-input','ai-prompt-input','ai-message','ai-reasoning','ai-artifact','ai-suggestions','ai-context-meter','ai-task-list','ai-tool-call','ai-orb-face','siri-orb','orb','animated-file-upload','animated-stepper','app-download-stack','auth-form','country-picker','calendar','pagination','text-morph','number-flow','digit-roll','price-flow','morph-icon','morph-toggle','music-toggle','dynamic-island','vector-editor-toolbar','interactive-image-selector','product-card','pinned-list','file-tree','folder-reveal','social-hover-card','rich-popover','gooey-popover','swap-panel','image-generation-panel']);
const textNames = new Set(['blur-out-up','bottom-up-letters','depth-parallax-words','focus-blur-resolve','gravity-letters','kinetic-center-build','kinetic-type-scroll','line-by-line-slide','mask-reveal-up','micro-scale-fade','per-character-rise','per-word-crossfade','perspective-text-3d','power-off-slide','ransom-note','reveal-text','rolling-text','scale-down-fade','scramble-hover','shine-text','short-slide-down','short-slide-right','soft-blur-in','spring-scale-in','stagger-from-center','stagger-from-edges','top-down-letters','typewriter-text','wave-text']);

export function getConfig(name: string, module: Module): PreviewConfig | undefined {
  if (primitiveNames.has(name)) return { render: C => <PrimitiveDemo name={name} m={module} C={C} />, style: { width: '100%', minHeight: 360, position: 'relative', display: 'grid', placeItems: 'center' } };
  if (stateNames.has(name)) return { render: C => <StateDemo name={name} m={module} C={C} />, style: { width: '100%', minHeight: 360, position: 'relative', display: 'grid', placeItems: 'center' } };
  if (name.endsWith('-transition') || ['fade-through','shared-axis-x','shared-axis-y','shared-axis-z'].includes(name)) return { render: C => <TransitionDemo C={C} />, style: { width: '100%', minHeight: 390, position: 'relative', display: 'grid', placeItems: 'center' } };
  if (textNames.has(name)) return { children: 'Make room for a new idea.', props: { className: 'text-center text-4xl font-semibold tracking-tight leading-tight', triggerOnView: false }, style: { width: '100%', minHeight: 360, display: 'grid', placeItems: 'center', position: 'relative' } };
  const simple: Record<string, PreviewConfig> = {
    'alert': { props: { title: '设计稿已准备好', icon: <Check size={18} />, variant: 'success' }, children: '现在可以继续检查移动端布局与交付文件。' },
    'empty': { props: { title: '开始第一个设计探索', description: '添加图片或写下一句话，为这个工作空间建立一个起点。', icon: <Folder size={22} />, action: <Button>创建样例项目</Button> } },
    'badge': { children: <><module.StatusDot status="success" pulse />本地样例</> },
    'skeleton': { props: { className: 'h-36 w-72 rounded-xl' } },
    'separator': { props: { className: 'w-64' } },
    'kbd': { children: '⌘ K' },
    'ai-loader': { props: { label: '正在整理设计简报', showElapsed: true } },
    'ai-response': { props: { text: `${copy}\n\n先完成内容分组，再调整标题、图片与操作的距离。` } },
    'ai-sources': { props: { label: '本地参考来源', defaultOpen: true, sources: labels.map((title, i) => ({ id: String(i), title, url: image(i), description: '本地视觉参考样例' })) } },
    'ai-citation': { props: { title: '视觉参考样例', label: '1', url: image(0), description: copy, favicon: <ImageIcon size={16} /> } },
    'button-copy': { props: { text: copy, content: copy, 'aria-label': '复制样例设计描述' } },
    'breadcrumb': { props: { items: [{ label: '工作空间', href: '#workspace' }, { label: '设计项目', href: '#projects' }, { label: '封面探索' }] } },
    'header-2': { props: { imageSrc: image(0), imageAlt: '本地风景样例' } },
    'coverflow-carousel': { props: { items: labels.map((label, i) => ({ id: String(i), image: image(i), alt: label })), className: 'h-80 w-full' } },
    'orbital-image-wheel': { props: { items: Array.from({ length: 8 }, (_, i) => ({ id: String(i), image: image(i), alt: `风景 ${i + 1}`, label: labels[i % 3] })), radius: 150, className: 'h-96 w-full' } },
    'hover-image-list': { props: { items: labels.map((title, i) => ({ id: String(i), title, image: image(i), alt: title, meta: `0${i + 1} · 视觉探索` })), className: 'w-full max-w-xl' } },
    'photo-stack': { props: { photos: labels.map((label, i) => ({ id: String(i), src: image(i), alt: label, caption: label })) } },
    'time-machine-stack': { props: { className: 'h-72 w-full max-w-md', items: labels.map((title, i) => ({ id: String(i), content: <div className="h-64 overflow-hidden rounded-xl border bg-background"><img src={image(i)} alt={title} className="h-40 w-full object-cover" /><h3 className="p-5 text-lg font-medium">{title}</h3></div> })) } },
    'animated-list': { props: { feed: true, feedInterval: 2200, items: labels.map((title, i) => ({ id: String(i), content: <div className="flex items-center gap-4 rounded-xl border bg-background p-4"><div className="grid size-10 place-items-center rounded-full bg-muted"><Bell size={18} /></div><div><h3 className="text-sm font-medium">{title}已更新</h3><p className="mt-1 text-xs text-muted-foreground">设计项目 · 刚刚</p></div></div> })) } },
    'animated-avatar-group': { props: { avatars: labels.map((alt, i) => ({ src: i === 0 ? portrait : image(i), alt })), maxVisible: 3, size: 56 } },
    'floating-navbar': { props: { items: labels.map((label, i) => ({ id: String(i), label, icon: [<Home size={16} />, <Folder size={16} />, <Settings size={16} />][i] })), position: 'top', hideOnScroll: false, className: 'relative inset-auto mx-auto w-fit' } },
    'expandable-navbar': { props: { items: labels.map((label, i) => ({ id: String(i), label, panel: <div className="grid gap-3 p-4"><h3 className="font-medium">{label}</h3><p className="text-sm leading-7 text-muted-foreground">{copy}</p><img src={image(i)} alt={label} className="h-28 w-full rounded-lg object-cover" /></div> })), width: 350 } },
    'dock': { props: { items: [Home, Folder, ImageIcon, Settings].map((Icon, i) => ({ id: String(i), label: ['主页', '文件', '图像', '设置'][i], icon: <Icon size={22} /> })) } },
    'cursor-follow': { children: <div className="grid h-72 w-full place-items-center rounded-xl bg-muted text-sm">移动指针，观察跟随效果</div>, props: { className: 'h-72 w-full' } },
    'cursor-image-trail': { children: <div className="grid h-80 place-items-center text-lg">移动指针，留下画面轨迹</div>, props: { images: Array.from({ length: 6 }, (_, i) => ({ src: image(i), alt: `风景 ${i + 1}` })), className: 'h-80 w-full overflow-hidden rounded-xl bg-muted' } },
    'dither-image': { props: { src: image(2), alt: '本地风景的抖色渲染', className: 'h-72 w-full max-w-md', width: 480, height: 320 } },
    'ascii-render': { props: { source: { type: 'image', src: image(2) }, alt: '本地风景 ASCII 渲染', columns: 70, className: 'w-full max-w-xl' } },
    'book': { props: { title: 'Small details,\nclear ideas.', color: '#547773', width: 220, illustration: <Sparkles size={48} /> } },
    'aurora-curtain': { children: <div className="grid h-80 place-items-center"><h3 className="text-center text-4xl font-semibold text-white">Quiet lights.<br />Moving ideas.</h3></div>, props: { className: 'h-80 w-full overflow-hidden rounded-2xl bg-zinc-950' }, dark: true },
    'svg-clip-mask': { children: <img src={image(2)} alt="被曲线裁切的本地风景" className="size-full object-cover" />, props: { className: 'size-72', shape: 'blob', animate: 'morph' } },
    'unlock-face-id': { children: <div className="max-w-sm p-6 text-center"><h3 className="text-xl font-medium">你的私密设计空间</h3><p className="mt-3 text-sm text-muted-foreground">点击扫描图标查看解锁动画。</p></div> },
  };
  return simple[name];
}
