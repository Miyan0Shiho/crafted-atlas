import * as React from 'react';
import { Tabs as Primitive } from 'radix-ui';
import { cn } from '../utils';
export const Tabs=Primitive.Root;
export const TabsList=React.forwardRef<React.ElementRef<typeof Primitive.List>,React.ComponentPropsWithoutRef<typeof Primitive.List>>(({className,...props},ref)=><Primitive.List ref={ref} className={cn('inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground',className)} {...props}/>);
export const TabsTrigger=React.forwardRef<React.ElementRef<typeof Primitive.Trigger>,React.ComponentPropsWithoutRef<typeof Primitive.Trigger>>(({className,...props},ref)=><Primitive.Trigger ref={ref} className={cn('inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow',className)} {...props}/>);
export const TabsContent=React.forwardRef<React.ElementRef<typeof Primitive.Content>,React.ComponentPropsWithoutRef<typeof Primitive.Content>>(({className,...props},ref)=><Primitive.Content ref={ref} className={cn('mt-2 outline-none focus-visible:ring-2 focus-visible:ring-ring',className)} {...props}/>);
TabsList.displayName='TabsList';TabsTrigger.displayName='TabsTrigger';TabsContent.displayName='TabsContent';
