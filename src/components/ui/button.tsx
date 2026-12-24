import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/src/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg type-nav font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#438BFF] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#070B18] disabled:pointer-events-none disabled:opacity-50 shrink-0 cursor-pointer',
  {
    variants: {
      variant: {
        default:
          'bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-gradient-to-r dark:from-[#438BFF] dark:to-[#7857FF] dark:hover:brightness-110 dark:shadow-[0_0_16px_rgba(67,139,255,0.25)]',
        navy: 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-[#151E35] dark:hover:bg-[#1c2745] dark:border dark:border-[rgba(148,163,184,0.15)]',
        outline:
          'border border-slate-200 bg-white text-slate-900 hover:bg-slate-50 dark:border-[rgba(148,163,184,0.18)] dark:bg-[#151E35]/80 dark:text-[#F8FAFC] dark:hover:bg-[#1b2742] dark:hover:border-[#438BFF]/40',
        secondary:
          'bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-[#151E35] dark:text-[#F8FAFC] dark:hover:bg-[#1d2945]',
        ghost:
          'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:bg-[#151E35] dark:hover:text-[#F8FAFC]',
        destructive: 'bg-red-600 text-white hover:bg-red-700',
      },
      size: {
        default: 'h-10 px-4 py-2 text-[13px]',
        sm: 'h-9 px-3 text-xs',
        lg: 'h-11 px-6 text-sm',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';
