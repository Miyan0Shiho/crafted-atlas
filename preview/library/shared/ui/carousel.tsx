import * as React from 'react';
import EmblaCarousel, { type EmblaCarouselType, type EmblaOptionsType, type EmblaPluginType } from 'embla-carousel';
import { ArrowLeft,ArrowRight } from 'lucide-react';
import { Button,type ButtonProps } from './button';
import { cn } from '../utils';
export type CarouselApi=EmblaCarouselType;
type CarouselProps=React.ComponentProps<'div'>&{opts?:EmblaOptionsType;plugins?:EmblaPluginType[];orientation?:'horizontal'|'vertical';setApi?:(api:CarouselApi)=>void};
type CarouselContextValue={viewportRef:(node:HTMLDivElement|null)=>void;api?:CarouselApi;orientation:'horizontal'|'vertical';scrollPrev:()=>void;scrollNext:()=>void;canScrollPrev:boolean;canScrollNext:boolean};
const Context=React.createContext<CarouselContextValue|null>(null);
function useCarousel(){const value=React.useContext(Context);if(!value)throw new Error('Carousel parts must be used inside Carousel');return value;}
function equalOptions(a:unknown,b:unknown):boolean{if(a===b)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(key=>equalOptions((a as Record<string,unknown>)[key],(b as Record<string,unknown>)[key]));}
export const Carousel=React.forwardRef<HTMLDivElement,CarouselProps>(({orientation='horizontal',opts,plugins,setApi,className,children,onKeyDownCapture,...props},ref)=>{
  const [viewport,setViewport]=React.useState<HTMLDivElement|null>(null);
  const [api,setInternalApi]=React.useState<CarouselApi>();
  const [canScrollPrev,setCanScrollPrev]=React.useState(false);
  const [canScrollNext,setCanScrollNext]=React.useState(false);
  const config=React.useRef({opts,plugins});
  const latest=React.useRef({opts,plugins,setApi});latest.current={opts,plugins,setApi};
  React.useEffect(()=>{
    if(!viewport)return;
    const instance=EmblaCarousel(viewport,{...latest.current.opts,axis:orientation==='horizontal'?'x':'y'},latest.current.plugins);
    config.current={opts:latest.current.opts,plugins:latest.current.plugins};
    const update=()=>{setCanScrollPrev(instance.canScrollPrev());setCanScrollNext(instance.canScrollNext());};
    instance.on('select',update).on('reInit',update);update();setInternalApi(instance);
    return()=>{instance.destroy();setInternalApi(undefined);};
  },[viewport,orientation]);
  React.useEffect(()=>{if(api)setApi?.(api);},[api,setApi]);
  React.useEffect(()=>{
    if(!api)return;
    const old=config.current;
    const samePlugins=(old.plugins?.length??0)===(plugins?.length??0)&&(plugins??[]).every((plugin,index)=>plugin===old.plugins?.[index]);
    if(!equalOptions(old.opts,opts)||!samePlugins){api.reInit({...opts,axis:orientation==='horizontal'?'x':'y'},plugins);config.current={opts,plugins};}
  },[api,opts,plugins,orientation]);
  const scrollPrev=React.useCallback(()=>api?.scrollPrev(),[api]);
  const scrollNext=React.useCallback(()=>api?.scrollNext(),[api]);
  return <Context.Provider value={{viewportRef:setViewport,api,orientation,scrollPrev,scrollNext,canScrollPrev,canScrollNext}}><div ref={ref} role="region" aria-roledescription="carousel" className={cn('relative',className)} onKeyDownCapture={event=>{onKeyDownCapture?.(event);if(event.defaultPrevented||(event.target as HTMLElement).closest('input,textarea,select,[contenteditable=true]'))return;if(event.key===(orientation==='horizontal'?'ArrowLeft':'ArrowUp')){event.preventDefault();scrollPrev();}else if(event.key===(orientation==='horizontal'?'ArrowRight':'ArrowDown')){event.preventDefault();scrollNext();}}} {...props}>{children}</div></Context.Provider>;
});
export const CarouselContent=React.forwardRef<HTMLDivElement,React.ComponentProps<'div'>>(({className,...props},ref)=>{const {viewportRef,orientation}=useCarousel();return <div ref={viewportRef} className="overflow-hidden"><div ref={ref} className={cn('flex',orientation==='horizontal'?'-ml-4':'-mt-4 flex-col',className)} {...props}/></div>;});
export const CarouselItem=React.forwardRef<HTMLDivElement,React.ComponentProps<'div'>>(({className,...props},ref)=>{const {orientation}=useCarousel();return <div ref={ref} role="group" aria-roledescription="slide" className={cn('min-w-0 shrink-0 grow-0 basis-full',orientation==='horizontal'?'pl-4':'pt-4',className)} {...props}/>;});
export const CarouselPrevious=React.forwardRef<HTMLButtonElement,ButtonProps>(({className,variant='outline',size='icon',onClick,disabled,...props},ref)=>{const {orientation,scrollPrev,canScrollPrev}=useCarousel();return <Button ref={ref} variant={variant} size={size} className={cn('absolute size-8 rounded-full',orientation==='horizontal'?'-left-12 top-1/2 -translate-y-1/2':'-top-12 left-1/2 -translate-x-1/2 rotate-90',className)} disabled={disabled||!canScrollPrev} onClick={event=>{onClick?.(event);if(!event.defaultPrevented)scrollPrev();}} {...props}><ArrowLeft className="size-4"/><span className="sr-only">Previous slide</span></Button>;});
export const CarouselNext=React.forwardRef<HTMLButtonElement,ButtonProps>(({className,variant='outline',size='icon',onClick,disabled,...props},ref)=>{const {orientation,scrollNext,canScrollNext}=useCarousel();return <Button ref={ref} variant={variant} size={size} className={cn('absolute size-8 rounded-full',orientation==='horizontal'?'-right-12 top-1/2 -translate-y-1/2':'-bottom-12 left-1/2 -translate-x-1/2 rotate-90',className)} disabled={disabled||!canScrollNext} onClick={event=>{onClick?.(event);if(!event.defaultPrevented)scrollNext();}} {...props}><ArrowRight className="size-4"/><span className="sr-only">Next slide</span></Button>;});
Carousel.displayName='Carousel';CarouselContent.displayName='CarouselContent';CarouselItem.displayName='CarouselItem';CarouselPrevious.displayName='CarouselPrevious';CarouselNext.displayName='CarouselNext';
