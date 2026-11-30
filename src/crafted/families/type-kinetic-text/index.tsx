import { useState } from 'react';
import type { CSSProperties } from 'react';
import type { CraftedProps } from '../../types';
import s from './index.module.css';
const hints: Record<string,string>={split:'拆开字与字之间的距离，再让它们相遇。',wave:'点击起伏，让四个字依次越过基线。',scramble:'打散次序，再把一句话重新找回来。',pointer:'靠近文字，它们会向指针轻轻聚拢。',scroll:'滚动下方纸带，让文字从边缘汇合。'};
export default function Kinetic({variant,reduced}:CraftedProps){
 const [active,setActive]=useState(false); const [point,setPoint]=useState({x:0,y:0}); const [scroll,setScroll]=useState(0);
 const chars=active&&variant==='scramble' ? '力字引有' : '字有引力';
 return <section className={s.root} data-reduced={reduced}><header><span>文字运动场</span><span>位置 / 节奏 / 引力</span></header>
 <div className={s.field} onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();setPoint({x:(e.clientX-r.left)/r.width-.5,y:(e.clientY-r.top)/r.height-.5});}} onPointerLeave={()=>setPoint({x:0,y:0})}>
 <div className={s.axis} aria-hidden="true"/><div className={s.word} aria-label={chars}>{[...chars].map((c,i)=>{
 let x=0,y=0,rotate=0;
 if(!reduced){if(variant==='pointer'){x=point.x*35-(i-1.5)*Math.abs(point.x)*9;y=point.y*40;rotate=point.x*(i-1.5)*6;}if(variant==='split'&&active){x=(i-1.5)*15;y=i%2?18:-18;rotate=(i-1.5)*7;}if(variant==='scroll'){x=(i-1.5)*(1-scroll)*35;y=(i%2?1:-1)*(1-scroll)*20;}}
 const style:CSSProperties={transform:`translate(${x}px,${y}px) rotate(${rotate}deg)`,animationDelay:`${i*110}ms`};
 return <span key={i} className={variant==='wave'&&active&&!reduced?s.wave:''} style={style} aria-hidden="true">{c}</span>;})}</div><span className={s.coordinate}>读得见的力 / 04</span></div>
 {variant==='scroll'?<div className={s.scroll} tabIndex={0} aria-label="滚动让文字汇合" onScroll={e=>{const el=e.currentTarget;setScroll(el.scrollTop/(el.scrollHeight-el.clientHeight));}}><div>向下滚动 ↓<p>字与字之间，有一段距离。</p><p>靠近，组成一句话。</p><p>此刻，相遇。</p></div></div>:<div className={s.actions}><p>{hints[variant]}</p><button aria-pressed={active} onClick={()=>{setActive(!active);if(variant==='pointer')setPoint(active?{x:0,y:0}:{x:.45,y:-.4});}}>{active?'恢复秩序 ↺':variant==='wave'?'起伏一次 ↗':variant==='pointer'?'吸引文字 ↗':'拨动文字 ↗'}</button></div>}
 </section>;
}
