'use client';

import type { CapacityReport, ImageMetadata } from '@/types';
import { formatBytes, formatNumber } from '@/lib/utils/file-utils';

interface ImageInspectorProps {
  metadata: ImageMetadata;
  capacity: CapacityReport;
}

export function ImageInspector({ metadata, capacity }: ImageInspectorProps) {
  const rows = [
    { label: 'Filename', value: metadata.filename, mono: false },
    { label: 'Source format', value: `${metadata.format} (output: PNG)`, mono: true },
    { label: 'File size', value: formatBytes(metadata.fileSize), mono: true },
    {
      label: 'Dimensions',
      value: `${formatNumber(metadata.width)} × ${formatNumber(metadata.height)} px`,
      mono: true,
    },
    { label: 'Pixel count', value: formatNumber(metadata.pixelCount), mono: true },
    {
      label: 'RGB channels',
      value: `${formatNumber(metadata.availableRgbChannels)} (alpha preserved)`,
      mono: true,
    },
    {
      label: 'Usable hiding capacity',
      value: formatBytes(capacity.maxPlaintextBytes),
      mono: true,
      highlight: true,
    },
    {
      label: 'Current payload size',
      value: formatBytes(capacity.currentPayloadBytes),
      mono: true,
    },
    {
      label: 'Capacity utilization',
      value: `${capacity.utilizationPercent.toFixed(1)}%`,
      mono: true,
      error: !capacity.fits && capacity.currentPayloadBytes > 0,
    },
  ];

  return (
    <section
      aria-label="Image inspection metrics"
      className="p-5 sm:p-6 space-y-3"
    >
      <div className="flex items-center justify-between pb-1">
        <h3 className="font-mono text-xs font-medium tracking-[0.04em] text-[#F3F5F4]">
          IMAGE INSPECTION
        </h3>
        <span className="font-mono text-[11px] text-[#6E7B82]">
          1 bit / RGB channel
        </span>
      </div>

      <dl className="divide-y divide-[#252D33]/70 border-t border-[#252D33] text-xs">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-4 py-2"
          >
            <dt className="text-[#89949B] shrink-0">{row.label}</dt>
            <dd
              className={`text-right truncate ${
                row.mono ? 'font-mono tabular-nums' : 'font-medium'
              } ${
                row.error
                  ? 'text-[#F06464]'
                  : row.highlight
                  ? 'text-[#38D996]'
                  : 'text-[#F3F5F4]'
              }`}
              title={row.value}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
