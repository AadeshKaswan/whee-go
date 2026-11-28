import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F70] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0E] disabled:pointer-events-none disabled:opacity-45',
  {
    variants: {
      variant: {
        primary:
          'bg-[#F43F70] text-[#F7F4F5] shadow-[0_8px_24px_-6px_rgba(244,63,112,0.45)] hover:bg-[#e12e5f] hover:shadow-[0_12px_28px_-6px_rgba(244,63,112,0.58)]',
        violet:
          'bg-[#F43F70] text-[#F7F4F5] shadow-[0_8px_24px_-6px_rgba(244,63,112,0.45)] hover:bg-[#e12e5f]',
        secondary:
          'border border-[#F43F70]/30 bg-[#F43F70]/12 text-[#FF7996] hover:bg-[#F43F70]/22',
        dark:
          'border border-[#30303A] bg-[#16161B] text-[#F7F4F5] hover:bg-[#1C1C22]',
        outline:
          'border border-[#30303A]/85 bg-[#16161B] text-[#F7F4F5] hover:border-[#FF7996]/50 hover:bg-[#1C1C22]',
        ghost:
          'text-[#8E8E9B] hover:bg-[#1C1C22] hover:text-[#F7F4F5]',
        danger:
          'border border-[#F43F70]/30 bg-[#F43F70]/12 text-[#FF7996] hover:bg-[#F43F70] hover:text-[#F7F4F5]',
      },
      size: {
        sm: 'h-9 px-4 text-xs',
        md: 'h-10 px-5 py-2',
        lg: 'h-12 px-7 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  )
);
Button.displayName = 'Button';
