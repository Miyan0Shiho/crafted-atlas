import * as React from 'react';
import { Slot } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils';
export const badgeVariants = cva('inline-flex items-center justify-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3', { variants: { variant: { default: 'border-transparent bg-primary text-primary-foreground', secondary: 'border-transparent bg-secondary text-secondary-foreground', destructive: 'border-transparent bg-destructive text-white', outline: 'text-foreground' } }, defaultVariants: { variant: 'default' } });
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> { asChild?: boolean; }
export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(({ className, variant, asChild, ...props }, ref) => { const Comp = asChild ? Slot.Root : 'span'; return <Comp ref={ref} className={cn(badgeVariants({ variant }), className)} {...props} />; });
Badge.displayName = 'Badge';
