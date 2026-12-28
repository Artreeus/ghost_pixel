'use client';

import { ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PrivacyIndicatorProps {
  compact?: boolean;
  className?: string;
}

export function PrivacyIndicator({ compact = false, className }: PrivacyIndicatorProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.06em] text-[#38D996] whitespace-nowrap shrink-0 select-none',
        className
      )}
      title="All image processing, encryption, and steganography run locally inside your browser."
    >
      <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{compact ? 'LOCAL ONLY' : 'LOCAL PROCESSING ACTIVE'}</span>
    </div>
  );
}
