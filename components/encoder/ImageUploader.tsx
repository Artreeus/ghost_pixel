'use client';

import * as React from 'react';
import { Image as ImageIcon, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { LoadedCarrierImage } from '@/types';
import { loadImageFileToRgba, loadSampleCarrierFile } from '@/lib/image/canvas';
import { validateCarrierImageFile } from '@/lib/utils/validation';
import { FileDropzone } from '@/components/shared/FileDropzone';
import { ImagePreview } from '@/components/shared/ImagePreview';
import { Button } from '@/components/ui/button';

interface ImageUploaderProps {
  carrier: LoadedCarrierImage | null;
  onCarrierLoaded: (carrier: LoadedCarrierImage) => void;
  onCarrierRemoved: () => void;
  disabled?: boolean;
}

const SAMPLE_CARRIERS = [
  {
    label: 'Courtyard sample',
    url: '/images/carrier-courtyard.jpg',
    filename: 'courtyard-dawn.jpg',
  },
  {
    label: 'Coastline sample',
    url: '/images/carrier-coastline.jpg',
    filename: 'nordic-coastline.jpg',
  },
];

export function ImageUploader({
  carrier,
  onCarrierLoaded,
  onCarrierRemoved,
  disabled = false,
}: ImageUploaderProps) {
  const replaceInputRef = React.useRef<HTMLInputElement>(null);
  const [loading, setLoading] = React.useState(false);

  const processFile = async (file: File) => {
    const validationError = validateCarrierImageFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setLoading(true);
    try {
      const loaded = await loadImageFileToRgba(file);
      onCarrierLoaded(loaded);
      toast.success(`Carrier image loaded (${loaded.metadata.width} × ${loaded.metadata.height})`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to decode image file.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = async (url: string, filename: string) => {
    setLoading(true);
    try {
      const file = await loadSampleCarrierFile(url, filename);
      const loaded = await loadImageFileToRgba(file);
      onCarrierLoaded(loaded);
      toast.success(`Sample carrier loaded (${loaded.metadata.width} × ${loaded.metadata.height})`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load sample image.');
    } finally {
      setLoading(false);
    }
  };

  if (!carrier) {
    return (
      <section className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-mono text-xs font-medium tracking-[0.04em] text-[#F3F5F4]">
              01 · CARRIER IMAGE
            </h2>
            <p className="mt-0.5 text-xs text-[#89949B]">
              Upload PNG, JPEG, or WebP. Exported output is always lossless PNG.
            </p>
          </div>
          <span className="font-mono text-[11px] text-[#6E7B82] whitespace-nowrap">
            RGB LSB
          </span>
        </div>

        <FileDropzone
          accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
          onFileSelected={processFile}
          title={loading ? 'Decoding pixel buffer...' : 'Drop a carrier photograph here'}
          subtitle="PNG, JPEG, or WebP up to 35 MB · Processed locally via Canvas"
          disabled={disabled || loading}
          inputId="encoder-carrier-input"
          ariaLabel="Upload carrier image"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="font-mono text-[11px] text-[#6E7B82]">Sample plates:</span>
          <div className="flex flex-wrap items-center gap-2">
            {SAMPLE_CARRIERS.map((sample) => (
              <button
                key={sample.filename}
                type="button"
                disabled={disabled || loading}
                onClick={() => handleLoadSample(sample.url, sample.filename)}
                className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#252D33] bg-[#090B0D] px-3 font-mono text-[11px] text-[#B8C2C8] transition-colors hover:border-[#38D996] hover:text-[#38D996] cursor-pointer disabled:opacity-50"
              >
                <ImageIcon className="h-3 w-3" aria-hidden="true" />
                <span>{sample.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-mono text-xs font-medium tracking-[0.04em] text-[#F3F5F4]">
            01 · CARRIER IMAGE
          </h2>
          <p className="mt-0.5 font-mono text-xs text-[#89949B] truncate max-w-[240px] sm:max-w-xs">
            {carrier.metadata.filename}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
            className="sr-only"
            aria-label="Replace carrier image"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) processFile(file);
              e.target.value = '';
            }}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled || loading}
            onClick={() => replaceInputRef.current?.click()}
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            <span>Replace</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled || loading}
            onClick={onCarrierRemoved}
            aria-label="Remove carrier image"
          >
            <Trash2 className="h-3 w-3 text-[#F06464]" aria-hidden="true" />
            <span className="text-[#F06464]">Remove</span>
          </Button>
        </div>
      </div>

      <ImagePreview
        src={carrier.previewUrl}
        alt={`Carrier preview: ${carrier.metadata.filename}`}
        caption={`${carrier.metadata.width} × ${carrier.metadata.height} · ${carrier.metadata.format} -> Lossless PNG`}
      />
    </section>
  );
}
