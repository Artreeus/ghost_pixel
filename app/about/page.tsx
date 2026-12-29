import Link from 'next/link';
import { AlertTriangle, ArrowRight, Lock, ShieldCheck, Unlock } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import {
  EditorialReveal,
  StaggerContainer,
  StaggerItem,
} from '@/components/shared/MotionPrimitives';
import { Button } from '@/components/ui/button';

const HEADER_FIELDS = [
  { offset: '0 – 7', size: '8 bytes', field: 'Magic signature', value: 'ASCII "GHOSTPIX" (0x47484F5354504958)' },
  { offset: '8', size: '1 byte', field: 'Container version', value: 'uint8 = 1' },
  { offset: '9', size: '1 byte', field: 'Encryption algorithm', value: 'uint8 = 1 (AES-256-GCM)' },
  { offset: '10', size: '1 byte', field: 'Key derivation function', value: 'uint8 = 1 (PBKDF2-SHA256)' },
  { offset: '11', size: '1 byte', field: 'Flags', value: 'uint8 = 0 (reserved)' },
  { offset: '12 – 15', size: '4 bytes', field: 'PBKDF2 iterations', value: 'uint32 Big-Endian (>= 310,000)' },
  { offset: '16 – 31', size: '16 bytes', field: 'Salt', value: 'CSPRNG random salt per encode' },
  { offset: '32 – 43', size: '12 bytes', field: 'Initialization vector', value: 'CSPRNG random 96-bit GCM nonce' },
  { offset: '44 – 47', size: '4 bytes', field: 'Ciphertext length', value: 'uint32 Big-Endian (includes 16-byte auth tag)' },
  { offset: '48 – 49', size: '2 bytes', field: 'Header checksum', value: 'CRC-16/CCITT over header bytes 0–47' },
  { offset: '50 – N', size: 'Variable', field: 'Ciphertext + Tag', value: 'AES-256-GCM encrypted binary payload' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#090B0D] text-[#F3F5F4]">
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-[1440px] border-x border-[#252D33]">
          <section className="gp-grid-surface border-b border-[#252D33] p-6 py-14 sm:p-12 lg:p-16">
            <EditorialReveal immediate className="max-w-3xl space-y-4">
              <p className="font-mono text-[11px] tracking-[0.06em] text-[#38D996]">
                TECHNICAL SPECIFICATION · REV 1.0
              </p>
              <h1 className="font-editorial text-4xl font-light tracking-[-0.02em] text-[#F3F5F4] sm:text-5xl [text-wrap:balance]">
                How GhostPixel encrypts and embeds your data.
              </h1>
              <p className="text-base leading-relaxed text-[#89949B]">
                Every operation executes strictly inside your browser through native Web Crypto
                API, HTML Canvas, and File APIs. No photograph, password, or message ever
                touches a remote server.
              </p>
            </EditorialReveal>
          </section>

          {/* Ruled 3-Step Pipeline */}
          <section className="border-b border-[#252D33]">
            <StaggerContainer
              immediate
              stagger={0.08}
              className="grid grid-cols-1 divide-y divide-[#252D33] md:grid-cols-3 md:divide-x md:divide-y-0"
            >
              <StaggerItem className="p-6 sm:p-10 space-y-3">
                <p className="font-mono text-[11px] text-[#38D996]">01 / BINARY PACKING</p>
                <h2 className="font-editorial text-2xl font-light text-[#F3F5F4]">
                  Structured payload buffer
                </h2>
                <p className="text-sm leading-relaxed text-[#89949B]">
                  Messages, notes, URLs, contacts, and binary attachments are packed into a
                  compact GPPL v1 byte array preserving exact filenames, MIME types, and raw
                  bytes without base64 inflation.
                </p>
              </StaggerItem>
              <StaggerItem className="p-6 sm:p-10 space-y-3">
                <p className="font-mono text-[11px] text-[#38D996]">02 / WEB CRYPTO</p>
                <h2 className="font-editorial text-2xl font-light text-[#F3F5F4]">
                  AES-256-GCM encryption
                </h2>
                <p className="text-sm leading-relaxed text-[#89949B]">
                  Your passphrase is stretched via PBKDF2-SHA256 at 310,000 iterations with a
                  fresh 16-byte CSPRNG salt, then encrypted with AES-256-GCM and a fresh 12-byte
                  IV with a 128-bit authentication tag.
                </p>
              </StaggerItem>
              <StaggerItem className="p-6 sm:p-10 space-y-3">
                <p className="font-mono text-[11px] text-[#38D996]">03 / PIXEL CHANNELS</p>
                <h2 className="font-editorial text-2xl font-light text-[#F3F5F4]">
                  RGB LSB embedding
                </h2>
                <p className="text-sm leading-relaxed text-[#89949B]">
                  Container bits replace the least significant bit of sequential Red, Green, and
                  Blue pixel channels. Alpha transparency remains strictly unaltered and output
                  is exported exclusively as lossless PNG.
                </p>
              </StaggerItem>
            </StaggerContainer>
          </section>

          {/* Container Specification Table */}
          <section
            id="container-spec"
            className="border-b border-[#252D33] p-6 py-12 sm:p-12 lg:p-16 space-y-6 scroll-mt-16"
          >
            <EditorialReveal className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="font-mono text-[11px] text-[#89949B]">WIRE LAYOUT · BIG-ENDIAN</p>
                <h2 className="font-editorial text-3xl font-light text-[#F3F5F4]">
                  Binary Container Format (v1)
                </h2>
              </div>
              <p className="font-mono text-xs text-[#89949B]">
                Capacity = <code className="text-[#F3F5F4]">floor((W × H × 3) / 8) - 66</code> bytes
              </p>
            </EditorialReveal>

            <EditorialReveal delay={0.08} className="overflow-x-auto border border-[#252D33] bg-[#0B0E11]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#252D33] bg-[#111519] font-mono text-[11px] text-[#89949B]">
                    <th className="px-4 py-3 font-medium">Byte Offset</th>
                    <th className="px-4 py-3 font-medium">Size</th>
                    <th className="px-4 py-3 font-medium">Field</th>
                    <th className="px-4 py-3 font-medium">Encoding / Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#252D33]">
                  {HEADER_FIELDS.map((row) => (
                    <tr key={row.offset} className="transition-colors hover:bg-[#13181D]">
                      <td className="px-4 py-3 font-mono tabular-nums text-[#38D996] whitespace-nowrap">
                        {row.offset}
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums text-[#B8C2C8] whitespace-nowrap">
                        {row.size}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#F3F5F4] whitespace-nowrap">
                        {row.field}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#89949B]">
                        {row.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </EditorialReveal>
          </section>

          {/* Sharing Guidelines & Threat Model */}
          <section
            id="sharing-guidelines"
            className="border-b border-[#252D33] scroll-mt-16"
          >
            <StaggerContainer
              stagger={0.08}
              className="grid grid-cols-1 divide-y divide-[#252D33] md:grid-cols-2 md:divide-x md:divide-y-0"
            >
              <StaggerItem className="p-6 py-10 sm:p-12 space-y-4">
                <div className="flex items-center gap-2 font-mono text-xs text-[#E5A93C]">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>PAYLOAD PRESERVATION</span>
                </div>
                <h3 className="font-editorial text-2xl font-light text-[#F3F5F4]">
                  Avoiding payload destruction
                </h3>
                <p className="text-sm leading-relaxed text-[#89949B]">
                  Because hidden data lives directly inside pixel least significant bits, any
                  transform that re-encodes or interpolates pixels destroys the container:
                </p>
                <ul className="space-y-2 text-sm text-[#B8C2C8] list-disc pl-5">
                  <li>Never convert the exported PNG to JPEG or lossy WebP.</li>
                  <li>Never resize, crop, filter, or screenshot the carrier image.</li>
                  <li>
                    Deliver the downloaded PNG strictly as an original file attachment rather
                    than a compressed social-media or chat image.
                  </li>
                </ul>
              </StaggerItem>

              <StaggerItem className="p-6 py-10 sm:p-12 space-y-4 bg-[#0B0E11]">
                <div className="flex items-center gap-2 font-mono text-xs text-[#38D996]">
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>SECURITY BOUNDARIES</span>
                </div>
                <h3 className="font-editorial text-2xl font-light text-[#F3F5F4]">
                  Honest threat model
                </h3>
                <p className="text-sm leading-relaxed text-[#89949B]">
                  GhostPixel guarantees zero network upload of your images, passphrases, or
                  recovered content. Keep these cryptographic limits in mind:
                </p>
                <ul className="space-y-2 text-sm text-[#B8C2C8] list-disc pl-5">
                  <li>
                    LSB steganography conceals data from casual inspection, not against dedicated
                    statistical steganalysis.
                  </li>
                  <li>
                    Secrecy depends on AES-256-GCM and password entropy. Always exchange the
                    passphrase through a separate channel.
                  </li>
                  <li>
                    All decoded text and URLs are treated strictly as untrusted data and never
                    executed as HTML or script.
                  </li>
                </ul>
              </StaggerItem>
            </StaggerContainer>
          </section>

          <div className="flex flex-wrap items-center gap-3 p-6 sm:p-12">
            <Button asChild variant="stark">
              <Link href="/encode">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Start Encoding</span>
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/decode">
                <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Decode an Image</span>
              </Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/studio">
                <span>Open Studio</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
