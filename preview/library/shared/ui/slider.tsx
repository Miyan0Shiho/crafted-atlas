import * as React from 'react';
import { Slider as Primitive } from 'radix-ui';
import { cn } from '../utils';
export const Slider=React.forwardRef<React.ElementRef<typeof Primitive.Root>,React.ComponentPropsWithoutRef<typeof Primitive.Root>>(({className,defaultValue,value,min=0,max=100,children,...props},ref)=>{
  const values=value ?? defaultValue ?? [min];
  return <Primitive.Root ref={ref} value={value} defaultValue={defaultValue ?? (value === undefined ? [min] : undefined)} min={min} max={max} className={cn('relative flex w-full touch-none select-none items-center data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col',className)} {...props}><Primitive.Track className="relative grow overflow-hidden rounded-full bg-secondary data-[orientation=horizontal]:h-2 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2"><Primitive.Range className="absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"/></Primitive.Track>{children ?? values.map((_,i)=><Primitive.Thumb key={i} aria-label={values.length>1 ? `Value ${i+1}` : props['aria-label']} className="block size-4 shrink-0 rounded-full border border-primary/50 bg-background shadow transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"/>)}</Primitive.Root>;
});
Slider.displayName='Slider';
