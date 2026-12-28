'use client';

import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { CapacityReport } from '@/types';
import { formatBytes } from '@/lib/utils/file-utils';
import { ProgressIndicator } from '@/components/shared/ProgressIndicator';

interface CapacityMeterProps {
  capacity: CapacityReport | null;
  payloadBytes: number;
}

export function CapacityMeter({ capacity, payloadBytes }: CapacityMeterProps) {
  if (!capacity) {
    return (
      <div className="p-5 sm:p-6 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono font-medium tracking-[0.04em] text-[#F3F5F4]">
            CAPACITY METER
          </span>
          <span className="font-mono tabular-nums text-[#89949B]">
            Payload: {formatBytes(payloadBytes)}
          </span>
        </div>
        <p className="text-xs text-[#89949B]">
          Upload a carrier photograph to calculate available RGB hiding capacity.
        </p>
      </div>
    );
  }

  const exceeded = payloadBytes > capacity.maxPlaintextBytes;
  const highUsage = !exceeded && capacity.utilizationPercent >= 80;
  const tone = exceeded ? 'error' : highUsage ? 'warning' : 'accent';

  return (
    <div className="p-5 sm:p-6 space-y-3">
      <ProgressIndicator
        percent={Math.min(100, capacity.utilizationPercent)}
        label="Carrier Capacity Utilization"
        detail={`${formatBytes(payloadBytes)} / ${formatBytes(capacity.maxPlaintextBytes)} (${capacity.utilizationPercent.toFixed(1)}%)`}
        tone={tone}
      />

      {exceeded ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[2px] border border-[#4D2326] bg-[#1F1214] p-3 text-xs text-[#F06464]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="font-semibold">Insufficient carrier capacity</p>
            <p className="text-[#F09A9A]">
              Payload exceeds available pixel channels by{' '}
              <span className="font-mono tabular-nums">
                {formatBytes(payloadBytes - capacity.maxPlaintextBytes)}
              </span>
              . Choose a higher-resolution photograph or remove large attachments.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between text-xs text-[#89949B]">
          <span className="inline-flex items-center gap-1.5 text-[#38D996]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {payloadBytes === 0 ? 'Ready for content' : 'Payload fits inside RGB LSBs'}
            </span>
          </span>
          <span className="font-mono tabular-nums">
            {formatBytes(Math.max(0, capacity.remainingBytes))} remaining
          </span>
        </div>
      )}
    </div>
  );
}
