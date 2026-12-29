'use client';

import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Lock,
  ScanLine,
  SearchX,
} from 'lucide-react';
import type { ContainerHeader, DecodingStatus } from '@/types';
import { formatBytes, formatNumber } from '@/lib/utils/file-utils';
import { DARKROOM_EASE } from '@/components/shared/MotionPrimitives';
import { ProgressIndicator } from '@/components/shared/ProgressIndicator';

interface PayloadScannerProps {
  status: DecodingStatus;
  header: ContainerHeader | null;
  progressPercent: number;
}

const STATUS_COPY: Record<
  DecodingStatus,
  { title: string; subtitle: string; tone: 'neutral' | 'accent' | 'warning' | 'error' }
> = {
  idle: {
    title: 'Awaiting image scan',
    subtitle: 'Upload an image and start scanning to inspect RGB least significant bits.',
    tone: 'neutral',
  },
  scanning: {
    title: 'Scanning image...',
    subtitle: 'Reading sequential RGB least significant bits from the image canvas.',
    tone: 'accent',
  },
  analyzing: {
    title: 'Analyzing pixel data...',
    subtitle: 'Validating container signature, version, header checksum, and payload bounds.',
    tone: 'accent',
  },
  no_payload: {
    title: 'No hidden payload found.',
    subtitle:
      'This image does not contain a valid GhostPixel signature. If it was originally encoded, compression or resizing may have stripped the embedded bits.',
    tone: 'warning',
  },
  payload_detected: {
    title: 'Encrypted payload detected.',
    subtitle: 'Container header and integrity checksum verified.',
    tone: 'accent',
  },
  password_required: {
    title: 'Password required.',
    subtitle: 'Encrypted payload detected. Enter the passphrase to derive the AES-256-GCM key.',
    tone: 'accent',
  },
  decrypting: {
    title: 'Decrypting payload...',
    subtitle: 'Running PBKDF2-SHA256 key derivation and verifying AES-256-GCM authentication.',
    tone: 'accent',
  },
  recovered: {
    title: 'Content successfully recovered.',
    subtitle: 'Authentication verified and all hidden content blocks deserialized.',
    tone: 'accent',
  },
  incorrect_password: {
    title: 'Incorrect password.',
    subtitle: 'Authentication failed. Check your passphrase and try again.',
    tone: 'error',
  },
  corrupted: {
    title: 'Image corrupted or unsupported.',
    subtitle:
      'A GhostPixel signature was detected, but the container header or payload bounds are damaged.',
    tone: 'error',
  },
};

export function PayloadScanner({
  status,
  header,
  progressPercent,
}: PayloadScannerProps) {
  const info = STATUS_COPY[status];
  const isBusy = status === 'scanning' || status === 'analyzing' || status === 'decrypting';

  const renderIcon = () => {
    if (isBusy) return <Loader2 className="h-4 w-4 animate-spin text-[#38D996]" aria-hidden="true" />;
    if (status === 'recovered') return <CheckCircle2 className="h-4 w-4 text-[#38D996]" aria-hidden="true" />;
    if (status === 'payload_detected' || status === 'password_required') {
      return <Lock className="h-4 w-4 text-[#38D996]" aria-hidden="true" />;
    }
    if (status === 'no_payload') return <SearchX className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />;
    if (status === 'incorrect_password' || status === 'corrupted') {
      return <AlertTriangle className="h-4 w-4 text-[#F06464]" aria-hidden="true" />;
    }
    return <ScanLine className="h-4 w-4 text-[#89949B]" aria-hidden="true" />;
  };

  const toneBgClass =
    info.tone === 'error'
      ? 'bg-[#160D0F]'
      : info.tone === 'warning'
      ? 'bg-[#14110A]'
      : info.tone === 'accent'
      ? 'bg-[#0B120F]'
      : 'bg-[#090B0D]';

  return (
    <section
      aria-live="polite"
      data-testid="decoder-status-panel"
      className={`${toneBgClass} p-5 sm:p-7 space-y-4 transition-colors duration-300`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={status}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -3 }}
          transition={{ duration: 0.18, ease: DARKROOM_EASE }}
          className="flex items-start gap-3"
        >
          <div className="mt-0.5 shrink-0">{renderIcon()}</div>
          <div className="space-y-1 min-w-0">
            <h2 className="font-mono text-xs font-medium uppercase tracking-[0.04em] text-[#F3F5F4]">
              {info.title}
            </h2>
            <p className="text-xs leading-relaxed text-[#89949B]">{info.subtitle}</p>
          </div>
        </motion.div>
      </AnimatePresence>

      {isBusy && (
        <ProgressIndicator
          percent={progressPercent}
          label={info.title}
          detail={`${progressPercent}%`}
        />
      )}

      <AnimatePresence>
        {header && (
          <motion.dl
            key="container-header-grid"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25, ease: DARKROOM_EASE }}
            className="grid grid-cols-2 divide-y divide-[#252D33] border border-[#252D33] bg-[#060809] text-xs sm:grid-cols-4 sm:divide-x sm:divide-y-0"
          >
            <div className="p-3">
              <dt className="font-mono text-[11px] text-[#89949B]">Signature</dt>
              <dd className="mt-0.5 font-mono text-[#38D996]">
                {header.magic} v{header.version}
              </dd>
            </div>
            <div className="p-3">
              <dt className="font-mono text-[11px] text-[#89949B]">Cipher</dt>
              <dd className="mt-0.5 font-mono text-[#F3F5F4]">AES-256-GCM</dd>
            </div>
            <div className="p-3">
              <dt className="font-mono text-[11px] text-[#89949B]">KDF Iterations</dt>
              <dd className="mt-0.5 font-mono tabular-nums text-[#F3F5F4]">
                {formatNumber(header.iterations)}
              </dd>
            </div>
            <div className="p-3">
              <dt className="font-mono text-[11px] text-[#89949B]">Encrypted Size</dt>
              <dd className="mt-0.5 font-mono tabular-nums text-[#F3F5F4]">
                {formatBytes(header.ciphertextLength)}
              </dd>
            </div>
          </motion.dl>
        )}
      </AnimatePresence>
    </section>
  );
}
