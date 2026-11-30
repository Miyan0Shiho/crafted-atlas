import * as React from 'react';
import { Checkbox as Primitive } from 'radix-ui';
import { Check, Minus } from 'lucide-react';
import { cn } from '../utils';
export const Checkbox=React.forwardRef<React.ElementRef<typeof Primitive.Root>,React.ComponentPropsWithoutRef<typeof Primitive.Root>>(({className,children,...props},ref)=><Primitive.Root ref={ref} className={cn('peer size-4 shrink-0 rounded-sm border border-primary shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground',className)} {...props}><Primitive.Indicator className="group flex items-center justify-center text-current">{children ?? <><Check className="size-3.5 group-data-[state=indeterminate]:hidden"/><Minus className="hidden size-3.5 group-data-[state=indeterminate]:block"/></>}</Primitive.Indicator></Primitive.Root>);
Checkbox.displayName='Checkbox';
