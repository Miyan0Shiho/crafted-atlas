import * as React from 'react';
import { Avatar as Primitive } from 'radix-ui';
import { cn } from '../utils';
export const Avatar=React.forwardRef<React.ElementRef<typeof Primitive.Root>,React.ComponentPropsWithoutRef<typeof Primitive.Root>>(({className,...props},ref)=><Primitive.Root ref={ref} className={cn('relative flex size-10 shrink-0 overflow-hidden rounded-full',className)} {...props}/>);
export const AvatarImage=React.forwardRef<React.ElementRef<typeof Primitive.Image>,React.ComponentPropsWithoutRef<typeof Primitive.Image>>(({className,...props},ref)=><Primitive.Image ref={ref} className={cn('aspect-square size-full object-cover',className)} {...props}/>);
export const AvatarFallback=React.forwardRef<React.ElementRef<typeof Primitive.Fallback>,React.ComponentPropsWithoutRef<typeof Primitive.Fallback>>(({className,...props},ref)=><Primitive.Fallback ref={ref} className={cn('flex size-full items-center justify-center rounded-full bg-muted',className)} {...props}/>);
Avatar.displayName='Avatar';AvatarImage.displayName='AvatarImage';AvatarFallback.displayName='AvatarFallback';
