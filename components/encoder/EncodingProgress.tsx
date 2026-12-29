'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Eye,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import type { EncodedResult, EncodingProgressState, EncodingStage } from '@/types';
import { formatBytes, triggerBlobDownload } from '@/lib/utils/file-utils';
import { ProgressIndicator } from '@/components/shared/ProgressIndicator';
import { ImagePreview } from '@/components/shared/ImagePreview';
import { DARKROOM_EASE } from '@/components/shared/MotionPrimitives';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface EncodingProgressProps {
  progress: EncodingProgressState;
  result: EncodedResult | null;
  onReset: () => void;
  onSendToDecoder?: (file: File) => void;
}

const ORDERED_STAGES: { id: EncodingStage; label: string }[] = [
  { id: 'analyzing', label: 'Analyzing image' },
  { id: 'checking_capacity', label: 'Checking capacity' },
  { id: 'preparing_content', label: 'Preparing content' },
  { id: 'encrypting', label: 'Encrypting payload' },
  { id: 'embedding', label: 'Embedding data' },
  { id: 'generating_png', label: 'Generating PNG' },
  { id: 'complete', label: 'Encoding complete' },
];

export function EncodingProgress({
  progress,
  result,
  onReset,
  onSendToDecoder,
}: EncodingProgressProps) {
  const [previewOpen, setPreviewOpen] = React.useState(false);

  if (progress.stage === 'idle') return null;

  const currentIndex = ORDERED_STAGES.findIndex((s) => s.id === progress.stage);

  if (progress.stage === 'error') {
    return (
      <motion.section
        role="alert"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: DARKROOM_EASE }}
        className="rounded-[2px] border border-[#4D2326] bg-[#190F11] p-5 space-y-2.5"
      >
        <div className="flex items-center gap-2 text-[#F06464]">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <h3 className="font-mono text-xs font-medium uppercase tracking-[0.04em]">
            Encoding halted
          </h3>
        </div>
        <p className="text-xs text-[#F0A4A4]">
          {progress.error || 'An error occurred while encoding your image.'}
        </p>
      </motion.section>
    );
  }

  if (progress.stage === 'complete' && result) {
    const handleDownload = () => {
      triggerBlobDownload(result.blob, result.filename);
    };

    const handleSendToDecoder = () => {
      if (!onSendToDecoder) return;
      const file = new File([result.blob], result.filename, { type: 'image/png' });
      onSendToDecoder(file);
    };

    return (
      <motion.section
        aria-live="polite"
        data-testid="encoding-complete-panel"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: DARKROOM_EASE }}
        className="rounded-[2px] border border-[#252D33] bg-[#0B0E11]"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#252D33] bg-[#060809] p-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[#38D996]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lossless PNG Sealed</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-light tracking-[-0.02em] text-[#F3F5F4]">
              Your message is now <em className="italic text-[#38D996]">hidden.</em>
            </h2>
            <p className="text-sm text-[#89949B]">
              Lossless PNG exported with {result.blockCount}{' '}
              {result.blockCount === 1 ? 'encrypted block' : 'encrypted blocks'} embedded in RGB
              pixel channels.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#38D996]">
            {result.width} × {result.height} PNG · {formatBytes(result.fileSize)}
          </span>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#252D33] md:grid-cols-12 md:divide-x md:divide-y-0">
          <div className="p-6 md:col-span-5">
            <ImagePreview
              src={result.previewUrl}
              alt={`Encoded PNG preview: ${result.filename}`}
              caption={result.filename}
            />
          </div>

          <div className="flex flex-col justify-between p-6 md:col-span-7 space-y-6">
            <div className="space-y-5">
              <dl className="grid grid-cols-2 divide-y divide-[#252D33] border border-[#252D33] bg-[#060809] text-xs">
                <div className="border-r border-[#252D33] p-3.5">
                  <dt className="font-mono text-[11px] text-[#89949B]">Output format</dt>
                  <dd className="mt-1 font-mono text-[#F3F5F4]">Lossless PNG</dd>
                </div>
                <div className="p-3.5">
                  <dt className="font-mono text-[11px] text-[#89949B]">Output file size</dt>
                  <dd className="mt-1 font-mono tabular-nums text-[#F3F5F4]">
                    {formatBytes(result.fileSize)}
                  </dd>
                </div>
                <div className="border-r border-[#252D33] p-3.5">
                  <dt className="font-mono text-[11px] text-[#89949B]">Encrypted payload</dt>
                  <dd className="mt-1 font-mono tabular-nums text-[#F3F5F4]">
                    {formatBytes(result.ciphertextBytes)}
                  </dd>
                </div>
                <div className="p-3.5">
                  <dt className="font-mono text-[11px] text-[#89949B]">Dimensions</dt>
                  <dd className="mt-1 font-mono tabular-nums text-[#F3F5F4]">
                    {result.width} × {result.height}
                  </dd>
                </div>
              </dl>

              <div className="rounded-[2px] border border-[#252D33] bg-[#090B0D] p-3.5 text-xs text-[#B8C2C8] leading-relaxed">
                <strong className="font-medium text-[#F3F5F4]">Sharing reminder:</strong> Send this
                downloaded PNG strictly as an original file attachment. Screenshots, resizing,
                or JPEG recompression on messaging platforms will destroy the embedded bits.
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Button type="button" onClick={handleDownload}>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download encoded image</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setPreviewOpen(true)}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Preview encoded image</span>
              </Button>
              {onSendToDecoder && (
                <Button
                  type="button"
                  variant="stark"
                  onClick={handleSendToDecoder}
                >
                  <span>Test in Decoder</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              )}
              <Button type="button" variant="ghost" onClick={onReset}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Start another encoding</span>
              </Button>
            </div>
          </div>
        </div>

        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{result.filename}</DialogTitle>
              <DialogDescription>
                Encoded lossless PNG ({result.width} × {result.height} ·{' '}
                {formatBytes(result.fileSize)}). Visually indistinguishable from the original
                photograph.
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4">
              <ImagePreview
                src={result.previewUrl}
                alt={`Full preview of ${result.filename}`}
                aspectClassName="aspect-[16/10]"
              />
            </div>
          </DialogContent>
        </Dialog>
      </motion.section>
    );
  }

  return (
    <motion.section
      aria-live="polite"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: DARKROOM_EASE }}
      className="rounded-[2px] border border-[#252D33] bg-[#0B0E11] p-5 space-y-5"
    >
      <ProgressIndicator
        percent={progress.percent}
        label={progress.message}
        detail={`${progress.percent}%`}
      />

      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 text-xs">
        {ORDERED_STAGES.map((stage, idx) => {
          const isDone = currentIndex > idx;
          const isCurrent = currentIndex === idx;
          return (
            <li
              key={stage.id}
              className={`flex items-center gap-2 rounded-[2px] border px-3 py-2 font-mono transition-colors duration-200 ${
                isCurrent
                  ? 'border-[#38D996] bg-[#0D1A15] text-[#38D996]'
                  : isDone
                  ? 'border-[#252D33] bg-[#090B0D] text-[#B8C2C8]'
                  : 'border-[#1C2329] bg-[#060809] text-[#667178]'
              }`}
            >
              {isDone ? (
                <Check className="h-3.5 w-3.5 text-[#38D996] shrink-0" aria-hidden="true" />
              ) : isCurrent ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <span className="h-3.5 w-3.5 text-center shrink-0">{idx + 1}</span>
              )}
              <span className="truncate">{stage.label}</span>
            </li>
          );
        })}
      </ol>
    </motion.section>
  );
}
