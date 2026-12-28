'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ImageOff } from 'lucide-react';
import { DARKROOM_EASE } from '@/components/shared/MotionPrimitives';
import { cn } from '@/lib/utils';

interface ImagePreviewProps {
  src: string;
  alt: string;
  scanning?: boolean;
  caption?: string;
  aspectClassName?: string;
  className?: string;
}

export function ImagePreview({
  src,
  alt,
  scanning = false,
  caption,
  aspectClassName = 'aspect-[4/3]',
  className,
}: ImagePreviewProps) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  const failed = failedSrc === src;

  return (
    <div
      className={cn(
        'relative overflow-hidden border border-[#252D33] bg-[#060809] rounded-[2px]',
        aspectClassName,
        className
      )}
    >
      {failed ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-[#89949B]">
          <ImageOff className="h-5 w-5 text-[#6E7B82]" aria-hidden="true" />
          <p className="font-mono text-xs">Image preview unavailable</p>
        </div>
      ) : (
        <motion.img
          key={src}
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          initial={{ opacity: 0, scale: 1.01 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: DARKROOM_EASE }}
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-contain bg-[#060809]"
        />
      )}

      {/* Subtle corner registration marks */}
      <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 h-2 w-2 border-l border-t border-[#F3F5F4]/40" />
      <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 h-2 w-2 border-r border-t border-[#F3F5F4]/40" />
      <span aria-hidden="true" className="pointer-events-none absolute left-2 bottom-2 h-2 w-2 border-l border-b border-[#F3F5F4]/40" />
      <span aria-hidden="true" className="pointer-events-none absolute right-2 bottom-2 h-2 w-2 border-r border-b border-[#F3F5F4]/40" />

      <AnimatePresence>
        {scanning && (
          <motion.div
            key="scan-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden bg-[#090B0D]/35"
          >
            <motion.div
              initial={{ top: '0%' }}
              animate={{ top: '100%' }}
              transition={{
                duration: 1.3,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="absolute inset-x-0 h-[2px] bg-[#38D996]"
            />
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: DARKROOM_EASE }}
              className="absolute inset-x-0 bottom-3 flex justify-center"
            >
              <span className="border border-[#38D996]/60 bg-[#090B0D]/95 px-3 py-1 font-mono text-[11px] tracking-[0.08em] text-[#38D996]">
                SCANNING PIXEL CHANNELS
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {caption && !scanning && (
        <div className="absolute inset-x-0 bottom-0 border-t border-[#252D33] bg-[#090B0D]/95 px-3 py-1.5 font-mono text-[11px] text-[#B8C2C8] truncate">
          {caption}
        </div>
      )}
    </div>
  );
}
