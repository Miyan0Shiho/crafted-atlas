import * as React from 'react';
import { HoverCard as Primitive } from 'radix-ui';
import { cn } from '../utils';
export const HoverCard=Primitive.Root;
export const HoverCardTrigger=Primitive.Trigger;
export const HoverCardContent=React.forwardRef<React.ElementRef<typeof Primitive.Content>,React.ComponentPropsWithoutRef<typeof Primitive.Content>>(({className,align='center',sideOffset=4,...props},ref)=><Primitive.Portal><Primitive.Content ref={ref} align={align} sideOffset={sideOffset} className={cn('z-50 w-64 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none',className)} {...props}/></Primitive.Portal>);
HoverCardContent.displayName='HoverCardContent';
