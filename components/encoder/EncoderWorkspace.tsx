'use client';

import * as React from 'react';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';
import type {
  ContentBlock,
  EncodedResult,
  EncodingProgressState,
  LoadedCarrierImage,
} from '@/types';
import { exportRgbaToPngBlob } from '@/lib/image/canvas';
import {
  estimateSerializedPayloadSize,
  serializeContentBlocks,
} from '@/lib/payload/serializer';
import { validateContentBlockForEncoding } from '@/lib/payload/validator';
import { evaluateCapacity } from '@/lib/steganography/capacity';
import { encodePayloadIntoRgba } from '@/lib/steganography/encoder';
import { buildEncodedPngFilename } from '@/lib/utils/file-utils';
import { ImageUploader } from './ImageUploader';
import { ImageInspector } from './ImageInspector';
import { CapacityMeter } from './CapacityMeter';
import { ContentEditor, createEmptyBlock } from './ContentEditor';
import { EncryptionPanel } from './EncryptionPanel';
import { EncodingProgress } from './EncodingProgress';
import { Button } from '@/components/ui/button';

interface EncoderWorkspaceProps {
  onSendToDecoder?: (file: File) => void;
}

const nextFrame = () =>
  new Promise<void>((resolve) => {
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 0);
    }
  });

export function EncoderWorkspace({ onSendToDecoder }: EncoderWorkspaceProps) {
  const [carrier, setCarrier] = React.useState<LoadedCarrierImage | null>(null);
  const [blocks, setBlocks] = React.useState<ContentBlock[]>(() => [
    {
      ...createEmptyBlock('text'),
      id: 'block-initial-1',
    },
  ]);
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [progress, setProgress] = React.useState<EncodingProgressState>({
    stage: 'idle',
    percent: 0,
    message: '',
  });
  const [result, setResult] = React.useState<EncodedResult | null>(null);

  const carrierRef = React.useRef<LoadedCarrierImage | null>(null);
  const resultRef = React.useRef<EncodedResult | null>(null);

  React.useEffect(() => {
    carrierRef.current = carrier;
  }, [carrier]);

  React.useEffect(() => {
    resultRef.current = result;
  }, [result]);

  // Cleanup object URLs on unmount
  React.useEffect(() => {
    return () => {
      if (carrierRef.current) URL.revokeObjectURL(carrierRef.current.previewUrl);
      if (resultRef.current) URL.revokeObjectURL(resultRef.current.previewUrl);
    };
  }, []);

  const payloadBytes = React.useMemo(
    () => estimateSerializedPayloadSize(blocks),
    [blocks]
  );

  const capacity = React.useMemo(() => {
    if (!carrier) return null;
    return evaluateCapacity(
      carrier.metadata.width,
      carrier.metadata.height,
      payloadBytes
    );
  }, [carrier, payloadBytes]);

  const isProcessing =
    progress.stage !== 'idle' &&
    progress.stage !== 'complete' &&
    progress.stage !== 'error';

  const handleCarrierLoaded = (loaded: LoadedCarrierImage) => {
    if (carrier) URL.revokeObjectURL(carrier.previewUrl);
    if (result) {
      URL.revokeObjectURL(result.previewUrl);
      setResult(null);
    }
    setCarrier(loaded);
    setProgress({ stage: 'idle', percent: 0, message: '' });
  };

  const handleCarrierRemoved = () => {
    if (carrier) URL.revokeObjectURL(carrier.previewUrl);
    setCarrier(null);
    setProgress({ stage: 'idle', percent: 0, message: '' });
  };

  const handleReset = () => {
    if (result) URL.revokeObjectURL(result.previewUrl);
    setResult(null);
    setPassword('');
    setConfirmPassword('');
    setBlocks([createEmptyBlock('text')]);
    setProgress({ stage: 'idle', percent: 0, message: '' });
  };

  const handleEncode = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!carrier) {
      toast.error('Please upload a carrier image first.');
      return;
    }

    if (blocks.length === 0) {
      toast.error('Add at least one secret content block.');
      return;
    }

    for (const block of blocks) {
      const err = validateContentBlockForEncoding(block);
      if (err) {
        toast.error(err);
        return;
      }
    }

    if (!password) {
      toast.error('Enter an encryption password.');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Password and confirmation do not match.');
      return;
    }

    if (result) {
      URL.revokeObjectURL(result.previewUrl);
      setResult(null);
    }

    try {
      setProgress({ stage: 'analyzing', percent: 10, message: 'Analyzing image...' });
      await nextFrame();

      setProgress({
        stage: 'checking_capacity',
        percent: 22,
        message: 'Checking capacity...',
      });
      await nextFrame();

      setProgress({
        stage: 'preparing_content',
        percent: 34,
        message: 'Preparing content...',
      });
      const serialized = serializeContentBlocks(blocks);
      const capCheck = evaluateCapacity(
        carrier.metadata.width,
        carrier.metadata.height,
        serialized.byteLength
      );
      if (!capCheck.fits) {
        throw new Error(
          'Payload exceeds available image capacity. Choose a larger image or reduce attachment size.'
        );
      }
      await nextFrame();

      setProgress({
        stage: 'encrypting',
        percent: 48,
        message: 'Encrypting payload with AES-256-GCM...',
      });
      await nextFrame();

      const stego = await encodePayloadIntoRgba({
        rgba: carrier.imageData.data,
        width: carrier.metadata.width,
        height: carrier.metadata.height,
        payloadBytes: serialized,
        password,
        onProgress: (stage, pct) => {
          if (stage === 'embedding') {
            setProgress({
              stage: 'embedding',
              percent: Math.max(58, Math.min(86, pct)),
              message: 'Embedding data into RGB pixel channels...',
            });
          }
        },
      });

      setProgress({
        stage: 'generating_png',
        percent: 92,
        message: 'Generating lossless PNG...',
      });
      await nextFrame();

      const pngBlob = await exportRgbaToPngBlob(
        stego.encodedRgba,
        stego.width,
        stego.height
      );
      const previewUrl = URL.createObjectURL(pngBlob);
      const filename = buildEncodedPngFilename(carrier.metadata.filename);

      setResult({
        blob: pngBlob,
        previewUrl,
        filename,
        fileSize: pngBlob.size,
        width: stego.width,
        height: stego.height,
        payloadBytes: serialized.byteLength,
        ciphertextBytes: stego.ciphertextBytes,
        blockCount: blocks.length,
      });

      // Clear password from component state once encoding completes
      setPassword('');
      setConfirmPassword('');

      setProgress({
        stage: 'complete',
        percent: 100,
        message: 'Encoding complete.',
      });
      toast.success('Encoding complete. Your lossless PNG is ready.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Encoding failed.';
      setProgress({ stage: 'error', percent: 0, message: 'Encoding failed', error: msg });
      toast.error(msg);
    }
  };

  const canSubmit =
    Boolean(carrier) &&
    blocks.length > 0 &&
    Boolean(password) &&
    password === confirmPassword &&
    (capacity ? capacity.fits : false) &&
    !isProcessing;

  return (
    <div className="h-full">
      {progress.stage === 'complete' && result ? (
        <div className="p-5 sm:p-8">
          <EncodingProgress
            progress={progress}
            result={result}
            onReset={handleReset}
            onSendToDecoder={onSendToDecoder}
          />
        </div>
      ) : (
        <form onSubmit={handleEncode} className="h-full" noValidate>
          <div className="grid grid-cols-1 divide-y divide-[#252D33] xl:grid-cols-12 xl:divide-x xl:divide-y-0">
            {/* Left column: Carrier plate, capacity meter, optical inspection */}
            <div className="divide-y divide-[#252D33] bg-[#0B0E11] xl:col-span-5">
              <ImageUploader
                carrier={carrier}
                onCarrierLoaded={handleCarrierLoaded}
                onCarrierRemoved={handleCarrierRemoved}
                disabled={isProcessing}
              />

              <CapacityMeter capacity={capacity} payloadBytes={payloadBytes} />

              {carrier && capacity && (
                <ImageInspector metadata={carrier.metadata} capacity={capacity} />
              )}
            </div>

            {/* Right column: Content blocks, passphrase, commit action */}
            <div className="divide-y divide-[#252D33] bg-[#090B0D] xl:col-span-7">
              <ContentEditor
                blocks={blocks}
                onChange={setBlocks}
                disabled={isProcessing}
              />

              <EncryptionPanel
                password={password}
                confirmPassword={confirmPassword}
                onPasswordChange={setPassword}
                onConfirmPasswordChange={setConfirmPassword}
                disabled={isProcessing}
              />

              {progress.stage !== 'idle' && (
                <div className="p-5 sm:p-7">
                  <EncodingProgress
                    progress={progress}
                    result={result}
                    onReset={handleReset}
                    onSendToDecoder={onSendToDecoder}
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0B0E11] p-5 sm:p-7">
                <div className="space-y-0.5 text-xs">
                  <p className="font-medium text-[#F3F5F4]">
                    Ready to encrypt and embed
                  </p>
                  <p className="font-mono text-[11px] text-[#89949B]">
                    Exports lossless PNG · Preserves original dimensions and alpha
                  </p>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={!canSubmit}
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isProcessing ? 'Encoding image...' : 'Encrypt & Embed into PNG'}</span>
                </Button>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
