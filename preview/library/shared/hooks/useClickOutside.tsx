import { useEffect, useRef, type RefObject } from 'react';
export function useClickOutside<T extends HTMLElement>(ref:RefObject<T|null>,handler:(event:MouseEvent|TouchEvent)=>void){
  const latest=useRef(handler);latest.current=handler;
  useEffect(()=>{
    const owner=ref.current?.ownerDocument??document;
    const outside=(event:MouseEvent|TouchEvent)=>{const node=ref.current;if(!node||event.composedPath().includes(node)||node.contains(event.target as Node))return;latest.current(event);};
    owner.addEventListener('mousedown',outside);owner.addEventListener('touchstart',outside,{passive:true});
    return()=>{owner.removeEventListener('mousedown',outside);owner.removeEventListener('touchstart',outside);};
  },[ref]);
}
export default useClickOutside;
