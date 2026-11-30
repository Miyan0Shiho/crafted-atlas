import { useState } from 'react';
import type { CraftedProps } from '../../types';
import s from './index.module.css';
const names: Record<string, string> = { weight: '字重', width: '字宽', slant: '倾斜', optical: '光学尺寸', scroll: '滚动字重' };
export default function VariableType({ variant, reduced }: CraftedProps) {
 const [value, setValue] = useState(50);
 const weight = Math.round(200 + value * 7);
 const style = variant === 'width' ? { transform: `scaleX(${.65 + value / 140})` } : variant === 'slant' ? { transform: `skewX(${-value / 5}deg)` } : variant === 'optical' ? { fontSize: `clamp(32px, ${4 + value / 18}vw, ${48 + value * .6}px)`, letterSpacing: `${-.02 - value / 2500}em`, fontWeight: 400 + value * 3 } : { fontWeight: weight, fontVariationSettings: `'wght' ${weight}` };
 return <section className={s.root} data-reduced={reduced}>
  <header><span>字形研究所 / 第四号样张</span><span>可变 · {names[variant]}</span></header>
  <div className={s.sheet} onPointerMove={e => { if (variant !== 'weight' || e.pointerType === 'touch') return; const r=e.currentTarget.getBoundingClientRect(); setValue(Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100))); }}>
   <div className={s.guide}>字面之内，自有分量。</div><div className={s.type} style={style}>字有引力</div><div className={s.baseline}>一笔一画，找到恰好的声音。</div>
  </div>
  {variant === 'scroll' ? <div className={s.scroll} tabIndex={0} aria-label="滚动改变字重" onScroll={e=> { const el=e.currentTarget; setValue(el.scrollTop/(el.scrollHeight-el.clientHeight)*100); }}><div>向下滚动，让文字逐渐沉下去。<br/><br/>轻，如一张纸。<br/><br/>稳，如一块石。<br/><br/>重，也是一种语气。</div></div> : <label className={s.control}><span>{names[variant]}</span><input aria-label={names[variant]} type="range" min="0" max="100" value={value} onChange={e=>setValue(+e.target.value)}/><output>{variant === 'weight' ? weight : Math.round(value)}</output></label>}
  <footer><span>{variant === 'weight' ? '移动指针或拖动滑块，比较笔画的重量。' : variant === 'width' ? '横向伸缩字面，保持基线不变。' : variant === 'slant' ? '让笔画倾斜，读出向前的力量。' : variant === 'optical' ? '字号、字距与字重协同变化。' : '在下方文字窗内滚动，也可用方向键。'}</span><button onClick={()=>setValue(50)}>回到中点 ↺</button></footer>
 </section>;
}
