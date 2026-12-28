'use client';

import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface ProgressIndicatorProps {
  percent: number;
  label?: string;
  detail?: string;
  tone?: 'accent' | 'warning' | 'error';
  className?: string;
}

export function ProgressIndicator({
  percent,
  label,
  detail,
  tone = 'accent',
  className,
}: ProgressIndicatorProps) {
  const clamped = Math.max(0, Math.min(100, percent));

  const barColor =
    tone === 'error'
      ? 'bg-[#F06464]'
      : tone === 'warning'
      ? 'bg-[#E5A93C]'
      : 'bg-[#38D996]';

  return (
    <div className={cn('space-y-2', className)}>
      {(label || detail) && (
        <div className="flex items-center justify-between gap-4 text-xs">
          <span className="font-medium text-[#F3F5F4] truncate">{label}</span>
          {detail && (
            <span className="font-mono tabular-nums text-[#89949B] whitespace-nowrap shrink-0">
              {detail}
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Progress'}
        className="h-1 w-full overflow-hidden bg-[#1D242B]"
      >
        <motion.div
          className={cn('h-full origin-left', barColor)}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: clamped / 100 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  );
}
