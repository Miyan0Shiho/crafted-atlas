import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils';
const variants=cva('relative w-full rounded-lg border p-4 text-sm [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:size-4 [&:has(>svg)]:pl-11', {variants:{variant:{default:'bg-background text-foreground',destructive:'border-destructive/50 text-destructive [&>svg]:text-destructive'}},defaultVariants:{variant:'default'}});
export const Alert=React.forwardRef<HTMLDivElement,React.ComponentProps<'div'>&VariantProps<typeof variants>>(({className,variant,...props},ref)=><div ref={ref} role="alert" className={cn(variants({variant}),className)} {...props}/>);
export const AlertTitle=React.forwardRef<HTMLHeadingElement,React.ComponentProps<'h5'>>(({className,...props},ref)=><h5 ref={ref} className={cn('mb-1 font-medium leading-none tracking-tight',className)} {...props}/>);
export const AlertDescription=React.forwardRef<HTMLDivElement,React.ComponentProps<'div'>>(({className,...props},ref)=><div ref={ref} className={cn('text-sm [&_p]:leading-relaxed',className)} {...props}/>);
Alert.displayName='Alert'; AlertTitle.displayName='AlertTitle'; AlertDescription.displayName='AlertDescription';
