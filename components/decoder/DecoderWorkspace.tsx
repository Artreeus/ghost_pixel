'use client';

import * as React from 'react';
import { toast } from 'sonner';
import type {
  ContainerHeader,
  DecodedPayload,
  DecodingStatus,
  LoadedCarrierImage,
} from '@/types';
import { DecryptionError } from '@/lib/crypto/encryption';
import { loadImageFileToRgba } from '@/lib/image/canvas';
import { deserializeContentBlocks } from '@/lib/payload/serializer';
import {
  decryptExtractedContainer,
  scanRgbaForPayload,
} from '@/lib/steganography/decoder';
import { DecodeUploader } from './DecodeUploader';
import { PayloadScanner } from './PayloadScanner';
import { PasswordPrompt } from './PasswordPrompt';
import { DecodedContent } from './DecodedContent';

interface DecoderWorkspaceProps {
  initialFile?: File | null;
  onConsumedInitialFile?: () => void;
}

const delayFrame = (ms: number = 120) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export function DecoderWorkspace({
  initialFile,
  onConsumedInitialFile,
}: DecoderWorkspaceProps) {
  const [image, setImage] = React.useState<LoadedCarrierImage | null>(null);
  const [status, setStatus] = React.useState<DecodingStatus>('idle');
  const [progressPercent, setProgressPercent] = React.useState(0);
  const [header, setHeader] = React.useState<ContainerHeader | null>(null);
  const [ciphertext, setCiphertext] = React.useState<Uint8Array | null>(null);
  const [recovered, setRecovered] = React.useState<DecodedPayload | null>(null);
  const [passwordError, setPasswordError] = React.useState<string | undefined>(
    undefined
  );

  const imageRef = React.useRef<LoadedCarrierImage | null>(null);

  React.useEffect(() => {
    imageRef.current = image;
  }, [image]);

  React.useEffect(() => {
    return () => {
      if (imageRef.current) URL.revokeObjectURL(imageRef.current.previewUrl);
    };
  }, []);

  const runScan = React.useCallback(async (target: LoadedCarrierImage) => {
    setHeader(null);
    setCiphertext(null);
    setRecovered(null);
    setPasswordError(undefined);

    setStatus('scanning');
    setProgressPercent(25);
    await delayFrame(160);

    setStatus('analyzing');
    setProgressPercent(65);
    await delayFrame(160);

    const scanResult = scanRgbaForPayload(
      target.imageData.data,
      target.metadata.width,
      target.metadata.height
    );

    setProgressPercent(100);

    if (scanResult.status === 'no_payload') {
      setStatus('no_payload');
      toast.info('No hidden payload found in this image.');
      return;
    }

    if (scanResult.status === 'corrupted' || !scanResult.header || !scanResult.ciphertext) {
      setStatus('corrupted');
      toast.error('Image corrupted or unsupported.');
      return;
    }

    setHeader(scanResult.header);
    setCiphertext(scanResult.ciphertext);
    setStatus('password_required');
    toast.success('Encrypted payload detected. Enter password to unlock.');
  }, []);

  // Auto-load & scan when handed off from Studio Encoder
  React.useEffect(() => {
    if (!initialFile) return;
    let cancelled = false;
    (async () => {
      try {
        const loaded = await loadImageFileToRgba(initialFile);
        if (cancelled) {
          URL.revokeObjectURL(loaded.previewUrl);
          return;
        }
        if (imageRef.current) URL.revokeObjectURL(imageRef.current.previewUrl);
        setImage(loaded);
        onConsumedInitialFile?.();
        await runScan(loaded);
      } catch {
        toast.error('Could not load image into decoder.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialFile, onConsumedInitialFile, runScan]);

  const handleImageLoaded = (loaded: LoadedCarrierImage) => {
    if (image) URL.revokeObjectURL(image.previewUrl);
    setImage(loaded);
    setHeader(null);
    setCiphertext(null);
    setRecovered(null);
    setPasswordError(undefined);
    setStatus('idle');
    setProgressPercent(0);
  };

  const handleClearSession = () => {
    if (image) URL.revokeObjectURL(image.previewUrl);
    setImage(null);
    setHeader(null);
    setCiphertext(null);
    setRecovered(null);
    setPasswordError(undefined);
    setStatus('idle');
    setProgressPercent(0);
    toast.success('Decoding session cleared from memory.');
  };

  const handleDecrypt = async (password: string) => {
    if (!header || !ciphertext) return;

    setPasswordError(undefined);
    setStatus('decrypting');
    setProgressPercent(45);

    // Yield one frame so decrypting indicator renders before PBKDF2 runs
    await delayFrame(40);

    try {
      const plaintextBytes = await decryptExtractedContainer(
        header,
        ciphertext,
        password
      );
      setProgressPercent(85);
      const parsedPayload = deserializeContentBlocks(plaintextBytes);
      setProgressPercent(100);
      setRecovered(parsedPayload);
      setStatus('recovered');
      toast.success('Content successfully recovered.');
    } catch (err) {
      if (err instanceof DecryptionError) {
        setStatus('incorrect_password');
        setPasswordError('Incorrect password. Please verify your passphrase and try again.');
        toast.error('Incorrect password.');
      } else {
        setStatus('corrupted');
        toast.error('Image corrupted or unsupported.');
      }
    }
  };

  const isScanning = status === 'scanning' || status === 'analyzing';
  const showPasswordPrompt =
    header !== null &&
    ciphertext !== null &&
    (status === 'payload_detected' ||
      status === 'password_required' ||
      status === 'decrypting' ||
      status === 'incorrect_password');

  return (
    <div className="h-full grid grid-cols-1 divide-y divide-[#252D33] xl:grid-cols-12 xl:divide-x xl:divide-y-0">
      <div className="divide-y divide-[#252D33] bg-[#0B0E11] xl:col-span-5">
        <DecodeUploader
          image={image}
          scanning={isScanning}
          onImageLoaded={handleImageLoaded}
          onImageRemoved={handleClearSession}
          onStartScan={() => {
            if (image) void runScan(image);
          }}
          scanDisabled={status === 'decrypting'}
        />
      </div>

      <div className="divide-y divide-[#252D33] bg-[#090B0D] xl:col-span-7">
        <PayloadScanner
          status={status}
          header={header}
          progressPercent={progressPercent}
        />

        {showPasswordPrompt && (
          <PasswordPrompt
            onDecrypt={handleDecrypt}
            decrypting={status === 'decrypting'}
            errorText={passwordError}
          />
        )}

        {status === 'recovered' && recovered && (
          <DecodedContent
            payload={recovered}
            onClearSession={handleClearSession}
          />
        )}
      </div>
    </div>
  );
}
