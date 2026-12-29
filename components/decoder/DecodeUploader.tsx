'use client';

import * as React from 'react';
import { RefreshCw, ScanSearch, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { LoadedCarrierImage } from '@/types';
import { loadImageFileToRgba } from '@/lib/image/canvas';
import { formatBytes, formatNumber } from '@/lib/utils/file-utils';
import { validateCarrierImageFile } from '@/lib/utils/validation';
import { FileDropzone } from '@/components/shared/FileDropzone';
import { ImagePreview } from '@/components/shared/ImagePreview';
import { Button } from '@/components/ui/button';

interface DecodeUploaderProps {
  image: LoadedCarrierImage | null;
  scanning: boolean;
  onImageLoaded: (loaded: LoadedCarrierImage) => void;
  onImageRemoved: () => void;
  onStartScan: () => void;
  scanDisabled?: boolean;
}

export function DecodeUploader({
  image,
  scanning,
  onImageLoaded,
  onImageRemoved,
  onStartScan,
  scanDisabled = false,
}: DecodeUploaderProps) {
  const replaceInputRef = React.useRef<HTMLInputElement>(null);
  const [loading, setLoading] = React.useState(false);

  const handleFile = async (file: File) => {
    const err = validateCarrierImageFile(file);
    if (err) {
      toast.error(err);
      return;
    }
    setLoading(true);
    try {
      const loaded = await loadImageFileToRgba(file);
      onImageLoaded(loaded);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Unable to read image file.');
    } finally {
      setLoading(false);
    }
  };

  if (!image) {
    return (
      <section className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-mono text-xs font-medium tracking-[0.04em] text-[#F3F5F4]">
              01 · UPLOAD ENCODED IMAGE
            </h2>
            <p className="mt-0.5 text-xs text-[#89949B]">
              Upload the original lossless PNG received from the sender to inspect pixel channels.
            </p>
          </div>
          <span className="font-mono text-[11px] text-[#6E7B82] whitespace-nowrap">
            LSB SCAN
          </span>
        </div>

        <FileDropzone
          accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
          onFileSelected={handleFile}
          title={loading ? 'Loading image pixel data...' : 'Drop an encoded PNG here'}
          subtitle="Original PNG files recommended · All scanning happens locally"
          disabled={loading}
          inputId="decoder-image-input"
          ariaLabel="Upload image to decode"
        />
      </section>
    );
  }

  return (
    <section className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-mono text-xs font-medium tracking-[0.04em] text-[#F3F5F4]">
            01 · LOADED IMAGE
          </h2>
          <p className="mt-0.5 font-mono text-xs text-[#89949B] truncate max-w-[240px] sm:max-w-xs">
            {image.metadata.filename}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
            className="sr-only"
            aria-label="Replace image to decode"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = '';
            }}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={scanning || loading}
            onClick={() => replaceInputRef.current?.click()}
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            <span>Replace</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={scanning || loading}
            onClick={onImageRemoved}
            aria-label="Remove uploaded image"
          >
            <Trash2 className="h-3 w-3 text-[#F06464]" aria-hidden="true" />
            <span className="text-[#F06464]">Remove</span>
          </Button>
        </div>
      </div>

      <ImagePreview
        src={image.previewUrl}
        alt={`Uploaded image for scanning: ${image.metadata.filename}`}
        scanning={scanning}
        caption={`${image.metadata.width} × ${image.metadata.height} · ${image.metadata.format} · ${formatBytes(image.metadata.fileSize)}`}
      />

      <dl className="grid grid-cols-2 divide-x divide-[#252D33] border border-[#252D33] bg-[#060809] text-xs">
        <div className="p-3">
          <dt className="font-mono text-[11px] text-[#89949B]">Dimensions</dt>
          <dd className="mt-0.5 font-mono tabular-nums text-[#F3F5F4]">
            {formatNumber(image.metadata.width)} × {formatNumber(image.metadata.height)}
          </dd>
        </div>
        <div className="p-3">
          <dt className="font-mono text-[11px] text-[#89949B]">RGB Channels</dt>
          <dd className="mt-0.5 font-mono tabular-nums text-[#F3F5F4]">
            {formatNumber(image.metadata.availableRgbChannels)}
          </dd>
        </div>
      </dl>

      <Button
        type="button"
        variant="stark"
        onClick={onStartScan}
        disabled={scanning || scanDisabled}
        className="w-full"
      >
        <ScanSearch className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{scanning ? 'Scanning image...' : 'Scan Image for Hidden Payload'}</span>
      </Button>
    </section>
  );
}
