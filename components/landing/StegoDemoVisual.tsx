'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Crosshair } from 'lucide-react';
import { cn } from '@/lib/utils';

type DemoStage = 'carrier' | 'encoded' | 'decoded';

interface PlateOption {
  id: 'courtyard' | 'coastline';
  code: string;
  label: string;
  filename: string;
  src: string;
  alt: string;
}

const PLATES: PlateOption[] = [
  {
    id: 'courtyard',
    code: 'PLATE 01',
    label: 'Concrete Courtyard',
    filename: 'courtyard-dawn.jpg',
    src: '/images/carrier-courtyard.jpg',
    alt: 'High-contrast brutalist concrete courtyard photograph used as an interactive steganographic carrier',
  },
  {
    id: 'coastline',
    code: 'PLATE 02',
    label: 'Basalt Coastline',
    filename: 'nordic-coastline.jpg',
    src: '/images/carrier-coastline.jpg',
    alt: 'Dark basalt sea cliffs and misty Atlantic coastline photograph used as an interactive steganographic carrier',
  },
];

const STAGES: { id: DemoStage; label: string }[] = [
  { id: 'carrier', label: '01 Carrier' },
  { id: 'encoded', label: '02 RGB LSB' },
  { id: 'decoded', label: '03 Reveal' },
];

interface SampledPixel {
  x: number;
  y: number;
  r: number;
  g: number;
  b: number;
  a: number;
  width: number;
  height: number;
}

function toBin7AndLsb(v: number): { high: string; lsb: string } {
  const bin = v.toString(2).padStart(8, '0');
  return { high: bin.slice(0, 7), lsb: bin.slice(7) };
}

export function StegoDemoVisual() {
  const [plateId, setPlateId] = React.useState<'courtyard' | 'coastline'>('courtyard');
  const [stage, setStage] = React.useState<DemoStage>('encoded');
  const [isInspecting, setIsInspecting] = React.useState(false);
  const [pointerPct, setPointerPct] = React.useState<{ x: number; y: number }>({
    x: 0.42,
    y: 0.48,
  });
  const [pixel, setPixel] = React.useState<SampledPixel>({
    x: 504,
    y: 430,
    r: 92,
    g: 101,
    b: 98,
    a: 255,
    width: 1200,
    height: 896,
  });

  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const pixelDataRef = React.useRef<{
    data: Uint8ClampedArray;
    width: number;
    height: number;
  } | null>(null);

  const activePlate = PLATES.find((p) => p.id === plateId) ?? PLATES[0];

  const sampleAtPercent = React.useCallback((px: number, py: number) => {
    const buf = pixelDataRef.current;
    if (!buf) return;
    const x = Math.max(0, Math.min(buf.width - 1, Math.floor(px * buf.width)));
    const y = Math.max(0, Math.min(buf.height - 1, Math.floor(py * buf.height)));
    const idx = (y * buf.width + x) * 4;
    setPixel({
      x,
      y,
      r: buf.data[idx],
      g: buf.data[idx + 1],
      b: buf.data[idx + 2],
      a: buf.data[idx + 3],
      width: buf.width,
      height: buf.height,
    });
  }, []);

  // Load real photograph pixels into an offscreen Canvas for live RGB inspection
  React.useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const canvas = canvasRef.current ?? document.createElement('canvas');
      canvasRef.current = canvas;
      const w = img.naturalWidth || 1200;
      const h = img.naturalHeight || 896;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      try {
        const imgData = ctx.getImageData(0, 0, w, h);
        pixelDataRef.current = { data: imgData.data, width: w, height: h };
        sampleAtPercent(0.42, 0.48);
      } catch {
        // Keep deterministic fallback values if canvas read is restricted
      }
    };
    img.src = activePlate.src;
    return () => {
      cancelled = true;
    };
  }, [activePlate.src, sampleAtPercent]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setPointerPct({ x: px, y: py });
    sampleAtPercent(px, py);
  };

  // Simulated encoded LSB flip (deterministic based on coordinates to illustrate real ±1 delta)
  const embeddedR = (pixel.r & 0xfe) | ((pixel.x + pixel.y) & 1);
  const embeddedG = (pixel.g & 0xfe) | ((pixel.x ^ pixel.y) & 1);
  const embeddedB = (pixel.b & 0xfe) | (pixel.y & 1);

  const rParts = toBin7AndLsb(stage === 'carrier' ? pixel.r : embeddedR);
  const gParts = toBin7AndLsb(stage === 'carrier' ? pixel.g : embeddedG);
  const bParts = toBin7AndLsb(stage === 'carrier' ? pixel.b : embeddedB);

  const usableKb = (
    Math.max(0, Math.floor((pixel.width * pixel.height * 3) / 8) - 66) / 1024
  ).toFixed(1);

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Interactive steganography pixel inspection demonstration"
      className="border-b border-[#252D33]"
    >
      {/* Instrument bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#252D33] bg-[#0C0F12] px-5 py-3 sm:px-8">
        <div className="flex flex-wrap items-center gap-4">
          <div
            role="tablist"
            aria-label="Steganography pipeline demonstration"
            className="inline-flex items-center border border-[#252D33] bg-[#090B0D] p-0.5 rounded-[2px]"
          >
            {STAGES.map((item) => {
              const active = stage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStage(item.id)}
                  className={cn(
                    'relative px-3 py-1 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer rounded-[1px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38D996]',
                    active
                      ? 'text-[#090B0D] font-medium'
                      : 'text-[#89949B] hover:text-[#F3F5F4]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="demo-stage-pill"
                      aria-hidden="true"
                      transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                      className="absolute inset-0 rounded-[1px] bg-[#F3F5F4]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs">
            {PLATES.map((plate) => {
              const active = plate.id === plateId;
              return (
                <button
                  key={plate.id}
                  type="button"
                  onClick={() => setPlateId(plate.id)}
                  className={cn(
                    'relative px-2.5 py-1 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                    active
                      ? 'text-[#38D996]'
                      : 'text-[#6E7B82] hover:text-[#F3F5F4]'
                  )}
                >
                  {plate.code}
                  {active && (
                    <motion.span
                      layoutId="demo-plate-underline"
                      aria-hidden="true"
                      transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                      className="absolute inset-x-2.5 bottom-0 h-[1px] bg-[#38D996]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums text-[#89949B]">
          <span className="inline-flex items-center gap-1.5">
            <Crosshair className="h-3 w-3 text-[#38D996]" aria-hidden="true" />
            <span>
              ({pixel.x}, {pixel.y})
            </span>
          </span>
          <span aria-hidden="true" className="text-[#252D33]">
            /
          </span>
          <span>
            {pixel.width} × {pixel.height} PNG
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-[#252D33]">
            /
          </span>
          <span className="hidden sm:inline text-[#F3F5F4]">{usableKb} KB capacity</span>
        </div>
      </div>

      {/* Main split workbench: Left optical plate, Right ruled specimen ledger */}
      <div className="grid grid-cols-1 divide-y divide-[#252D33] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Optical Plate */}
        <div className="lg:col-span-7 bg-[#060809] p-5 sm:p-8 flex flex-col justify-between gap-4">
          <div
            data-testid="stego-demo-plate"
            onPointerMove={handlePointerMove}
            onPointerEnter={() => setIsInspecting(true)}
            onPointerLeave={() => setIsInspecting(false)}
            className="relative overflow-hidden border border-[#252D33] bg-[#060809] aspect-[4/3] cursor-crosshair select-none"
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={activePlate.id}
                src={activePlate.src}
                alt={activePlate.alt}
                referrerPolicy="no-referrer"
                initial={{ opacity: 0, scale: 1.015 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full object-cover"
              />
            </AnimatePresence>

            {/* Corner darkroom registration ticks */}
            <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-[#F3F5F4]/60" />
            <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-[#F3F5F4]/60" />
            <span aria-hidden="true" className="pointer-events-none absolute left-3 bottom-3 h-3 w-3 border-l border-b border-[#F3F5F4]/60" />
            <span aria-hidden="true" className="pointer-events-none absolute right-3 bottom-3 h-3 w-3 border-r border-b border-[#F3F5F4]/60" />

            {/* Scanning sweep in LSB mode */}
            <AnimatePresence>
              {stage === 'encoded' && (
                <motion.div
                  key="lsb-sweep"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  <motion.div
                    initial={{ top: '0%' }}
                    animate={{ top: '100%' }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-x-0 h-[1px] bg-[#38D996]"
                  />
                </motion.div>
              )}

              {stage === 'decoded' && (
                <motion.div
                  key="reveal-shutter"
                  initial={{ top: '0%', opacity: 1 }}
                  animate={{ top: '100%', opacity: 0 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 h-[2px] bg-[#38D996]"
                />
              )}
            </AnimatePresence>

            {/* Live spring-tracked optical reticle */}
            <motion.div
              aria-hidden="true"
              animate={{
                left: `${pointerPct.x * 100}%`,
                top: `${pointerPct.y * 100}%`,
                scale: isInspecting ? 1.15 : 1,
              }}
              transition={{ type: 'spring', stiffness: 460, damping: 34, mass: 0.5 }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            >
              <div className="h-7 w-7 border border-[#38D996] bg-[#090B0D]/20" />
              <div className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 bg-[#38D996]" />
            </motion.div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#89949B]">
            <span>
              {activePlate.code} · {activePlate.filename}
            </span>
            <span>Move pointer across photograph to inspect live RGB channels</span>
          </div>
        </div>

        {/* Specimen Ledger */}
        <div className="lg:col-span-5 flex flex-col divide-y divide-[#252D33] bg-[#0B0E11]">
          {/* Live pixel channel readout */}
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[11px] text-[#89949B]">
                SAMPLED PIXEL ({pixel.x}, {pixel.y})
              </span>
              <span
                aria-hidden="true"
                style={{
                  backgroundColor: `rgb(${pixel.r}, ${pixel.g}, ${pixel.b})`,
                }}
                className="h-4 w-8 border border-[#252D33] transition-colors duration-100"
              />
            </div>

            <div className="divide-y divide-[#252D33]/70 border-y border-[#252D33] font-mono text-xs tabular-nums">
              <div className="grid grid-cols-[24px_48px_1fr_64px] items-center py-2">
                <span className="text-[#89949B]">R</span>
                <span className="text-[#F3F5F4]">{stage === 'carrier' ? pixel.r : embeddedR}</span>
                <span className="text-[#89949B]">
                  {rParts.high}
                  <motion.strong
                    key={`r-${stage}-${rParts.lsb}`}
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.15 }}
                    className={stage === 'carrier' ? 'text-[#F3F5F4]' : 'text-[#38D996]'}
                  >
                    {rParts.lsb}
                  </motion.strong>
                </span>
                <span className="text-right text-[11px] text-[#6E7B82]">
                  {stage === 'carrier' ? 'source' : '±1 LSB'}
                </span>
              </div>
              <div className="grid grid-cols-[24px_48px_1fr_64px] items-center py-2">
                <span className="text-[#89949B]">G</span>
                <span className="text-[#F3F5F4]">{stage === 'carrier' ? pixel.g : embeddedG}</span>
                <span className="text-[#89949B]">
                  {gParts.high}
                  <motion.strong
                    key={`g-${stage}-${gParts.lsb}`}
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.15 }}
                    className={stage === 'carrier' ? 'text-[#F3F5F4]' : 'text-[#38D996]'}
                  >
                    {gParts.lsb}
                  </motion.strong>
                </span>
                <span className="text-right text-[11px] text-[#6E7B82]">
                  {stage === 'carrier' ? 'source' : '±1 LSB'}
                </span>
              </div>
              <div className="grid grid-cols-[24px_48px_1fr_64px] items-center py-2">
                <span className="text-[#89949B]">B</span>
                <span className="text-[#F3F5F4]">{stage === 'carrier' ? pixel.b : embeddedB}</span>
                <span className="text-[#89949B]">
                  {bParts.high}
                  <motion.strong
                    key={`b-${stage}-${bParts.lsb}`}
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.15 }}
                    className={stage === 'carrier' ? 'text-[#F3F5F4]' : 'text-[#38D996]'}
                  >
                    {bParts.lsb}
                  </motion.strong>
                </span>
                <span className="text-right text-[11px] text-[#6E7B82]">
                  {stage === 'carrier' ? 'source' : '±1 LSB'}
                </span>
              </div>
              <div className="grid grid-cols-[24px_48px_1fr_64px] items-center py-2">
                <span className="text-[#6E7B82]">A</span>
                <span className="text-[#6E7B82]">{pixel.a}</span>
                <span className="text-[#6E7B82]">{pixel.a.toString(2).padStart(8, '0')}</span>
                <span className="text-right text-[11px] text-[#6E7B82]">locked</span>
              </div>
            </div>
          </div>

          {/* Stage-specific ledger detail */}
          <div className="flex-1 p-5 sm:p-6">
            <AnimatePresence mode="wait">
              {stage === 'carrier' && (
                <motion.div
                  key="carrier"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-4"
                >
                  <p className="font-mono text-[11px] text-[#38D996]">STAGE 01 · UNALTERED CARRIER</p>
                  <h3 className="font-editorial text-2xl font-light text-[#F3F5F4]">
                    Ordinary pixels, measured to the byte.
                  </h3>
                  <p className="text-xs leading-relaxed text-[#89949B]">
                    Any PNG, JPEG, or WebP photograph is decoded onto an in-browser HTML Canvas.
                    GhostPixel counts every available Red, Green, and Blue channel while
                    keeping the alpha channel strictly untouched.
                  </p>
                  <dl className="grid grid-cols-2 gap-4 border-t border-[#252D33] pt-4 font-mono text-xs tabular-nums">
                    <div>
                      <dt className="text-[#6E7B82]">Total RGB channels</dt>
                      <dd className="mt-1 text-[#F3F5F4]">
                        {(pixel.width * pixel.height * 3).toLocaleString()}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#6E7B82]">Usable payload</dt>
                      <dd className="mt-1 text-[#38D996]">{usableKb} KB</dd>
                    </div>
                  </dl>
                </motion.div>
              )}

              {stage === 'encoded' && (
                <motion.div
                  key="encoded"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-4"
                >
                  <p className="font-mono text-[11px] text-[#38D996]">
                    STAGE 02 · CONTAINER v1 EMBEDDING
                  </p>
                  <h3 className="font-editorial text-2xl font-light text-[#F3F5F4]">
                    Ciphertext distributed across least significant bits.
                  </h3>
                  <p className="text-xs leading-relaxed text-[#89949B]">
                    Before embedding, content blocks are packed into binary and encrypted via
                    AES-256-GCM with a fresh 16-byte salt and 12-byte IV. Modifying at most one
                    bit per RGB channel produces an imperceptible ±1/255 intensity shift.
                  </p>
                  <dl className="divide-y divide-[#252D33] border-t border-[#252D33] font-mono text-[11px] tabular-nums">
                    <div className="flex justify-between py-2">
                      <dt className="text-[#6E7B82]">00–07 · Magic</dt>
                      <dd className="text-[#38D996]">GHOSTPIX</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-[#6E7B82]">12–15 · PBKDF2</dt>
                      <dd className="text-[#F3F5F4]">310,000 iterations</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-[#6E7B82]">48–49 · Integrity</dt>
                      <dd className="text-[#F3F5F4]">CRC-16/CCITT + 128b GCM tag</dd>
                    </div>
                  </dl>
                </motion.div>
              )}

              {stage === 'decoded' && (
                <motion.div
                  key="decoded"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-4"
                >
                  <p className="font-mono text-[11px] text-[#38D996]">
                    STAGE 03 · AUTHENTICATED RECOVERY
                  </p>
                  <h3 className="font-editorial text-2xl font-light text-[#F3F5F4]">
                    Byte-exact recovery only with the right passphrase.
                  </h3>
                  <p className="text-xs leading-relaxed text-[#89949B]">
                    Recipients upload the lossless PNG, authenticate the GCM tag locally, and
                    recover text, validated links, contacts, and original binary attachments.
                  </p>
                  <div className="divide-y divide-[#252D33] border-t border-[#252D33] text-xs">
                    <div className="flex items-center justify-between py-2">
                      <span className="text-[#F3F5F4]">Key Handover Note</span>
                      <span className="font-mono text-[11px] text-[#89949B]">Text · 148 B</span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-[#F3F5F4] truncate mr-3">
                        https://vault.example.org/drop/9f82a
                      </span>
                      <span className="font-mono text-[11px] text-[#38D996] shrink-0">
                        Verified URL
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-[#F3F5F4]">briefing-2026.pdf</span>
                      <span className="font-mono text-[11px] text-[#89949B]">
                        PDF · 42.8 KB
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
