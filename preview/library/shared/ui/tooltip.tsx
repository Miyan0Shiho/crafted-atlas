import * as React from 'react';
import { Tooltip as Primitive } from 'radix-ui';
import { cn } from '../utils';
const ProviderContext=React.createContext(false);
export function TooltipProvider({children,...props}:React.ComponentProps<typeof Primitive.Provider>){return <ProviderContext.Provider value={true}><Primitive.Provider {...props}>{children}</Primitive.Provider></ProviderContext.Provider>;}
export function Tooltip(props:React.ComponentProps<typeof Primitive.Root>){const provided=React.useContext(ProviderContext);return provided?<Primitive.Root {...props}/>:<TooltipProvider><Primitive.Root {...props}/></TooltipProvider>;}
export const TooltipTrigger=Primitive.Trigger;
export const TooltipContent=React.forwardRef<React.ElementRef<typeof Primitive.Content>,React.ComponentPropsWithoutRef<typeof Primitive.Content>>(({className,sideOffset=4,...props},ref)=><Primitive.Portal><Primitive.Content ref={ref} sideOffset={sideOffset} className={cn('z-50 max-w-xs overflow-hidden rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground shadow-md',className)} {...props}/></Primitive.Portal>);
TooltipContent.displayName='TooltipContent';
