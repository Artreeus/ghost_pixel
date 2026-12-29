import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Lock, Unlock } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { StegoDemoVisual } from '@/components/landing/StegoDemoVisual';
import {
  EditorialReveal,
  OpticalFrameReveal,
  StaggerContainer,
  StaggerItem,
} from '@/components/shared/MotionPrimitives';
import { Button } from '@/components/ui/button';

const ARCHITECTURE_LEDGER = [
  {
    index: '01',
    title: 'Binary Payload Packing',
    body: 'Combine text messages, private notes, URLs, emails, phone numbers, structured contacts, and binary files (PDF, ZIP, DOCX, TXT, PNG, JPG) into one compact binary stream—zero base64 overhead and exact byte-for-byte attachment fidelity.',
    spec: ['Format: GPPL v1', 'Binary attachments', 'Live capacity meter'],
  },
  {
    index: '02',
    title: 'Authenticated Web Crypto Layer',
    body: 'Before touching any pixel, GhostPixel derives a 256-bit key using PBKDF2-SHA256 at 310,000 iterations with a fresh 16-byte CSPRNG salt, then encrypts under AES-256-GCM with a fresh 12-byte IV. Any wrong password or tampered bit fails immediately.',
    spec: ['AES-256-GCM', '310,000 PBKDF2 iters', 'Fresh salt & IV'],
  },
  {
    index: '03',
    title: 'RGB Least Significant Bit Embedding',
    body: 'The versioned 50-byte GHOSTPIX container header (protected by CRC-16) and ciphertext are distributed one bit per Red, Green, and Blue pixel channel. Original dimensions and alpha transparency remain strictly unaltered in the exported lossless PNG.',
    spec: ['1 bit / RGB channel', 'Alpha untouched', 'Lossless PNG only'],
  },
  {
    index: '04',
    title: 'Local Execution & Honest Threat Model',
    body: 'Zero accounts, zero servers, zero uploads, and zero AI services. Steganography conceals payload presence from casual observation, but does not guarantee statistical undetectability against forensic steganalysis—confidentiality always rests on AES-256-GCM.',
    spec: ['0 bytes uploaded', 'Untrusted rendering', 'No password storage'],
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#090B0D] text-[#F3F5F4]">
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-[1440px] border-x border-[#252D33]">
          {/* Editorial Masthead Hero */}
          <section className="gp-grid-surface border-b border-[#252D33]">
            <div className="grid grid-cols-1 divide-y divide-[#252D33] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
              {/* Left 7 columns: Sculptural editorial serif statement */}
              <div className="flex flex-col justify-between p-6 py-12 sm:p-10 lg:col-span-7 lg:p-14 lg:py-20">
                <div className="space-y-6">
                  <EditorialReveal immediate y={8} delay={0.02}>
                    <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.06em] text-[#89949B]">
                      <span>00</span>
                      <span aria-hidden="true" className="text-[#252D33]">
                        /
                      </span>
                      <span>PRIVATE IMAGE STEGANOGRAPHY STUDIO</span>
                    </div>
                  </EditorialReveal>

                  <EditorialReveal immediate y={16} delay={0.08}>
                    <h1 className="font-editorial text-4xl font-light leading-[0.98] tracking-[-0.03em] text-[#F3F5F4] sm:text-6xl lg:text-[4.5rem] [text-wrap:balance]">
                      Some things are better left{' '}
                      <span className="italic text-[#38D996]">unseen.</span>
                    </h1>
                  </EditorialReveal>
                </div>

                <EditorialReveal immediate y={10} delay={0.18}>
                  <p className="mt-10 max-w-lg font-mono text-xs leading-relaxed text-[#6E7B82]">
                    100% browser-native execution via HTML Canvas &amp; Web Crypto API. No
                    servers, no accounts, no cloud storage.
                  </p>
                </EditorialReveal>
              </div>

              {/* Right 5 columns: Concise lead, stark actions, technical baseline */}
              <div className="flex flex-col justify-between divide-y divide-[#252D33] bg-[#0B0E11] lg:col-span-5">
                <EditorialReveal
                  immediate
                  y={12}
                  delay={0.12}
                  className="p-6 py-10 sm:p-10 lg:p-12 space-y-8"
                >
                  <p className="text-base leading-relaxed text-[#B8C2C8]">
                    Transform ordinary photographs into private carriers of encrypted
                    information. Hide messages, links, notes, contacts, and files inside pixel
                    channels—and reveal them only to those who hold the passphrase.
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <Button asChild variant="stark" size="lg">
                      <Link href="/encode">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Start Encoding</span>
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="lg">
                      <Link href="/decode">
                        <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Decode an Image</span>
                      </Link>
                    </Button>
                  </div>
                </EditorialReveal>

                <StaggerContainer
                  immediate
                  stagger={0.07}
                  className="grid grid-cols-3 divide-x divide-[#252D33] text-xs"
                >
                  <StaggerItem className="p-5 sm:p-6 space-y-1">
                    <p className="font-mono text-[10px] text-[#6E7B82]">CIPHER</p>
                    <p className="font-mono text-sm font-medium text-[#F3F5F4]">
                      AES-256
                    </p>
                    <p className="text-[11px] text-[#89949B]">GCM 128-bit tag</p>
                  </StaggerItem>
                  <StaggerItem className="p-5 sm:p-6 space-y-1">
                    <p className="font-mono text-[10px] text-[#6E7B82]">KEY KDF</p>
                    <p className="font-mono text-sm font-medium tabular-nums text-[#F3F5F4]">
                      310,000
                    </p>
                    <p className="text-[11px] text-[#89949B]">PBKDF2-SHA256</p>
                  </StaggerItem>
                  <StaggerItem className="p-5 sm:p-6 space-y-1">
                    <p className="font-mono text-[10px] text-[#6E7B82]">NETWORK</p>
                    <p className="font-mono text-sm font-medium tabular-nums text-[#38D996]">
                      0 Bytes
                    </p>
                    <p className="text-[11px] text-[#89949B]">Strict local mode</p>
                  </StaggerItem>
                </StaggerContainer>
              </div>
            </div>
          </section>

          {/* Interactive Darkroom Optical Plate & Pixel Loupe */}
          <StegoDemoVisual />

          {/* Ruled Editorial Architecture Ledger — ZERO SaaS Bento Cards */}
          <section className="border-b border-[#252D33]">
            <EditorialReveal className="grid grid-cols-1 border-b border-[#252D33] p-6 py-10 sm:p-10 lg:grid-cols-12 lg:items-end lg:px-14">
              <div className="lg:col-span-7 space-y-2">
                <p className="font-mono text-[11px] tracking-[0.06em] text-[#89949B]">
                  ARCHITECTURE LEDGER
                </p>
                <h2 className="font-editorial text-3xl font-light tracking-[-0.02em] text-[#F3F5F4] sm:text-4xl [text-wrap:balance]">
                  Verifiable cryptography paired with lossless pixel geometry.
                </h2>
              </div>
              <div className="mt-4 lg:col-span-5 lg:mt-0 lg:text-right">
                <Link
                  href="/about"
                  className="group inline-flex items-center gap-1.5 font-mono text-xs text-[#38D996] hover:text-[#76E5B2] transition-colors"
                >
                  <span>Inspect full container v1 specification</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </EditorialReveal>

            <StaggerContainer as="ol" stagger={0.07} className="divide-y divide-[#252D33]">
              {ARCHITECTURE_LEDGER.map((row) => (
                <StaggerItem
                  key={row.index}
                  as="li"
                  className="group grid grid-cols-1 gap-6 p-6 transition-colors duration-200 hover:bg-[#0E1216] sm:p-10 lg:grid-cols-12 lg:items-start lg:px-14"
                >
                  <div className="lg:col-span-2 flex items-baseline gap-3">
                    <span className="font-mono text-xs text-[#38D996]">{row.index}</span>
                    <span
                      aria-hidden="true"
                      className="h-[1px] w-6 bg-[#252D33] transition-all duration-300 group-hover:w-10 group-hover:bg-[#38D996]"
                    />
                  </div>

                  <div className="lg:col-span-6 space-y-2.5">
                    <h3 className="font-editorial text-2xl font-light text-[#F3F5F4] transition-colors duration-200 group-hover:text-[#FFFFFF]">
                      {row.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#89949B] max-w-xl">
                      {row.body}
                    </p>
                  </div>

                  <div className="lg:col-span-4 flex flex-col gap-1.5 lg:items-end font-mono text-xs text-[#B8C2C8]">
                    {row.spec.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </section>

          {/* Archival Plate 02 & Delivery Discipline Split */}
          <section className="border-b border-[#252D33]">
            <div className="grid grid-cols-1 divide-y divide-[#252D33] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
              <div className="bg-[#060809] p-6 sm:p-10 lg:col-span-6 lg:p-12 space-y-4">
                <OpticalFrameReveal className="relative overflow-hidden border border-[#252D33] aspect-[4/3]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/carrier-coastline.jpg"
                    alt="Dark basalt sea cliffs and misty Atlantic coastline carrier specimen"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.025]"
                  />
                  <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-[#F3F5F4]/50" />
                  <span aria-hidden="true" className="pointer-events-none absolute right-3 bottom-3 h-3 w-3 border-r border-b border-[#F3F5F4]/50" />
                </OpticalFrameReveal>
                <div className="flex items-center justify-between font-mono text-[11px] text-[#89949B]">
                  <span>PLATE 02 · BASALT COASTLINE</span>
                  <span className="tabular-nums">LOSSLESS PNG CARRIER</span>
                </div>
              </div>

              <EditorialReveal className="flex flex-col justify-between p-6 py-10 sm:p-10 lg:col-span-6 lg:p-14 space-y-8 bg-[#0B0E11]">
                <div className="space-y-4">
                  <p className="font-mono text-[11px] tracking-[0.06em] text-[#89949B]">
                    TRANSMISSION DISCIPLINE
                  </p>
                  <h2 className="font-editorial text-3xl font-light leading-tight text-[#F3F5F4] [text-wrap:balance]">
                    Preserve every pixel bit from sender to recipient.
                  </h2>
                  <p className="text-sm leading-relaxed text-[#89949B]">
                    Because hidden ciphertext resides in the least significant bit of each RGB
                    channel, lossy recompression silently erases the payload. Always send your
                    exported PNG as an uncompressed file attachment—never as a resized gallery
                    photo or screenshot.
                  </p>
                </div>

                <dl className="divide-y divide-[#252D33] border-y border-[#252D33] text-xs">
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-[#89949B]">Recommended transfer</dt>
                    <dd className="font-mono text-[#38D996]">Original PNG attachment</dd>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-[#89949B]">Destructive transforms</dt>
                    <dd className="font-mono text-[#F06464]">JPEG, resize, screenshots</dd>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-[#89949B]">Passphrase exchange</dt>
                    <dd className="font-mono text-[#F3F5F4]">Separate out-of-band channel</dd>
                  </div>
                </dl>

                <div>
                  <Button asChild variant="outline">
                    <Link href="/studio">
                      <span>Open Unified Studio</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </EditorialReveal>
            </div>
          </section>

          {/* Architectural Split Entry Band — replaces generic SaaS CTA box */}
          <section aria-label="Direct workspace entry">
            <EditorialReveal>
              <div className="grid grid-cols-1 divide-y divide-[#252D33] md:grid-cols-2 md:divide-x md:divide-y-0">
                <Link
                  href="/encode"
                  className="group flex items-end justify-between gap-6 p-8 py-12 transition-colors duration-200 hover:bg-[#111519] sm:px-14"
                >
                  <div className="space-y-2">
                    <span className="font-mono text-[11px] text-[#38D996]">WORKSPACE 01</span>
                    <h2 className="font-editorial text-3xl font-light text-[#F3F5F4] group-hover:text-[#38D996] transition-colors duration-200">
                      Encode a photograph
                    </h2>
                    <p className="text-xs text-[#89949B]">
                      Encrypt messages, links, contacts, and files into a lossless PNG.
                    </p>
                  </div>
                  <ArrowRight
                    className="h-5 w-5 shrink-0 text-[#89949B] transition-transform duration-200 group-hover:translate-x-1.5 group-hover:text-[#38D996]"
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href="/decode"
                  className="group flex items-end justify-between gap-6 p-8 py-12 transition-colors duration-200 hover:bg-[#111519] sm:px-14"
                >
                  <div className="space-y-2">
                    <span className="font-mono text-[11px] text-[#89949B]">WORKSPACE 02</span>
                    <h2 className="font-editorial text-3xl font-light text-[#F3F5F4] group-hover:text-[#38D996] transition-colors duration-200">
                      Decode a received PNG
                    </h2>
                    <p className="text-xs text-[#89949B]">
                      Scan RGB channels, verify container integrity, and recover original files.
                    </p>
                  </div>
                  <ArrowRight
                    className="h-5 w-5 shrink-0 text-[#89949B] transition-transform duration-200 group-hover:translate-x-1.5 group-hover:text-[#38D996]"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </EditorialReveal>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
