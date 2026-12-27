import type { LoadedCarrierImage } from '@/types';
import { buildImageMetadata } from './image-analysis';

/**
 * Decodes an uploaded image File into full-resolution RGBA ImageData via HTML Canvas.
 * Uses colorSpace: 'srgb' and willReadFrequently: true for deterministic pixel values.
 */
export async function loadImageFileToRgba(file: File): Promise<LoadedCarrierImage> {
  const previewUrl = URL.createObjectURL(file);

  try {
    const img = await loadHtmlImage(previewUrl);
    const width = img.naturalWidth;
    const height = img.naturalHeight;

    if (!width || !height) {
      throw new Error('Could not read image dimensions.');
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d', {
      willReadFrequently: true,
      colorSpace: 'srgb',
    });

    if (!ctx) {
      throw new Error('Canvas 2D context is unavailable in this browser.');
    }

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height);

    const metadata = buildImageMetadata({
      filename: file.name,
      mimeType: file.type || 'image/png',
      fileSize: file.size,
      width,
      height,
    });

    return {
      file,
      previewUrl,
      metadata,
      imageData,
    };
  } catch (err) {
    URL.revokeObjectURL(previewUrl);
    throw err;
  }
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image file.'));
    img.src = src;
  });
}

/**
 * Renders an RGBA pixel buffer onto an offscreen Canvas and exports a lossless PNG Blob.
 * Never exports JPEG or lossy formats.
 */
export async function exportRgbaToPngBlob(
  rgba: Uint8ClampedArray,
  width: number,
  height: number
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d', { colorSpace: 'srgb' });
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable.');
  }

  // Copy into a standard ArrayBuffer-backed Uint8ClampedArray for ImageData constructor
  const pixelCopy = new Uint8ClampedArray(rgba.length);
  pixelCopy.set(rgba);
  const imgData = new ImageData(pixelCopy, width, height);
  ctx.putImageData(imgData, 0, 0);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to encode PNG image.'));
          return;
        }
        resolve(blob);
      },
      'image/png'
    );
  });
}

/**
 * Fetches a local static sample carrier image from /images/* and wraps it as a real File.
 */
export async function loadSampleCarrierFile(
  url: string,
  filename: string
): Promise<File> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Could not load sample carrier photograph.');
  }
  const blob = await response.blob();
  return new File([blob], filename, { type: blob.type || 'image/jpeg' });
}
