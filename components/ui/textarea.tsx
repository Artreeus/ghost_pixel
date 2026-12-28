import * as React from 'react';
import { cn } from '@/lib/utils';

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          'flex min-h-[108px] w-full rounded-[2px] border border-[#252D33] bg-[#090B0D] px-3.5 py-2.5 text-sm text-[#F3F5F4] placeholder:text-[#58636A] transition-colors focus-visible:outline-none focus-visible:border-[#38D996] disabled:cursor-not-allowed disabled:opacity-45',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';

export { Textarea };
