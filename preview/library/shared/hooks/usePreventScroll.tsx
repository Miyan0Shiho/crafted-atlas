import { useEffect,useLayoutEffect,useRef } from 'react';
export const useIsomorphicLayoutEffect=typeof window==='undefined'?useEffect:useLayoutEffect;
let locks=0;
let restore:(()=>void)|undefined;
export function usePreventScroll({isDisabled=false,focusCallback}:{isDisabled?:boolean;focusCallback?:()=>void}={}){
  const callback=useRef(focusCallback);callback.current=focusCallback;
  useIsomorphicLayoutEffect(()=>{
    if(isDisabled)return;
    if(locks++===0){
      const root=document.documentElement;
      const body=document.body;
      const x=window.scrollX,y=window.scrollY;
      const rootOverflow=root.style.overflow;
      const rootPadding=root.style.paddingRight;
      const bodyPosition=body.style.position,bodyTop=body.style.top,bodyLeft=body.style.left,bodyWidth=body.style.width;
      const gap=Math.max(0,window.innerWidth-root.clientWidth);
      if(gap)root.style.paddingRight=`${parseFloat(getComputedStyle(root).paddingRight||'0')+gap}px`;
      root.style.overflow='hidden';
      body.style.position='fixed';body.style.top=`${-y}px`;body.style.left=`${-x}px`;body.style.width='100%';
      restore=()=>{root.style.overflow=rootOverflow;root.style.paddingRight=rootPadding;body.style.position=bodyPosition;body.style.top=bodyTop;body.style.left=bodyLeft;body.style.width=bodyWidth;window.scrollTo(x,y);};
    }
    callback.current?.();
    return()=>{if(--locks===0){restore?.();restore=undefined;}};
  },[isDisabled]);
}
