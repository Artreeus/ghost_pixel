import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-[2px] text-[13px] font-medium tracking-[0.01em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38D996] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090B0D] disabled:pointer-events-none disabled:opacity-40 cursor-pointer',
  {
    variants: {
      variant: {
        default:
          'bg-[#38D996] text-[#090B0D] font-semibold hover:bg-[#76E5B2]',
        stark:
          'bg-[#F3F5F4] text-[#090B0D] font-semibold hover:bg-[#DCE2E0]',
        secondary:
          'bg-[#151A1F] text-[#F3F5F4] border border-[#252D33] hover:bg-[#1B2228] hover:border-[#3A464F]',
        outline:
          'border border-[#252D33] bg-transparent text-[#F3F5F4] hover:bg-[#111519] hover:border-[#89949B]',
        ghost:
          'bg-transparent text-[#89949B] hover:text-[#F3F5F4] hover:bg-[#151A1F]',
        destructive:
          'bg-[#1F1214] text-[#F06464] border border-[#4D2326] hover:bg-[#2C1619]',
      },
      size: {
        default: 'h-10 px-5 py-2',
        sm: 'h-8 px-3.5 text-xs',
        lg: 'h-12 px-6 text-[13px]',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
