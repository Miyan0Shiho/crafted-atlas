import * as React from 'react';
import { Progress as Primitive } from 'radix-ui';
import { cn } from '../utils';
export const Progress=React.forwardRef<React.ElementRef<typeof Primitive.Root>,React.ComponentPropsWithoutRef<typeof Primitive.Root>>(({className,value,max=100,...props},ref)=><Primitive.Root ref={ref} value={value} max={max} className={cn('relative h-2 w-full overflow-hidden rounded-full bg-primary/20',className)} {...props}><Primitive.Indicator className="h-full w-full flex-1 bg-primary transition-transform" style={{transform:`translateX(-${100-(value==null?0:Math.min(100,Math.max(0,value/max*100)))}%)`}}/></Primitive.Root>);
Progress.displayName='Progress';
