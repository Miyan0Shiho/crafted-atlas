import * as React from 'react';
import { Accordion as Primitive } from 'radix-ui';
import { ChevronDown } from 'lucide-react';
import { cn } from '../utils';
export const Accordion=Primitive.Root;
export const AccordionItem=React.forwardRef<React.ElementRef<typeof Primitive.Item>,React.ComponentPropsWithoutRef<typeof Primitive.Item>>(({className,...props},ref)=><Primitive.Item ref={ref} className={cn('border-b',className)} {...props}/>);
export const AccordionTrigger=React.forwardRef<React.ElementRef<typeof Primitive.Trigger>,React.ComponentPropsWithoutRef<typeof Primitive.Trigger>>(({className,children,...props},ref)=><Primitive.Header className="flex"><Primitive.Trigger ref={ref} className={cn('flex flex-1 items-center justify-between gap-4 py-4 text-left text-sm font-medium outline-none transition-all hover:underline focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&[data-state=open]>svg]:rotate-180',className)} {...props}>{children}<ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-200"/></Primitive.Trigger></Primitive.Header>);
export const AccordionContent=React.forwardRef<React.ElementRef<typeof Primitive.Content>,React.ComponentPropsWithoutRef<typeof Primitive.Content>>(({className,children,...props},ref)=><Primitive.Content ref={ref} className="overflow-hidden text-sm" {...props}><div className={cn('pb-4 pt-0',className)}>{children}</div></Primitive.Content>);
AccordionItem.displayName='AccordionItem';AccordionTrigger.displayName='AccordionTrigger';AccordionContent.displayName='AccordionContent';
