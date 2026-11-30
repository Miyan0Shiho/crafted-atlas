import * as React from 'react';
import { Label as Primitive } from 'radix-ui';
import { cn } from '../utils';
export const Label=React.forwardRef<React.ElementRef<typeof Primitive.Root>,React.ComponentPropsWithoutRef<typeof Primitive.Root>>(({className,...props},ref)=><Primitive.Root ref={ref} className={cn('text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',className)} {...props}/>);
Label.displayName='Label';
