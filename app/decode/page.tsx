import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Sidebar } from '@/components/layout/Sidebar';
import { DecoderWorkspace } from '@/components/decoder/DecoderWorkspace';

export default function DecodePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#090B0D] text-[#F3F5F4]">
      <Navbar />

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 border-x border-[#252D33]">
        <Sidebar />

        <main className="flex-1 min-w-0 flex flex-col">
          <header className="space-y-1.5 border-b border-[#252D33] bg-[#0B0E11] px-5 py-6 sm:px-8">
            <p className="font-mono text-[11px] tracking-[0.06em] text-[#38D996]">
              DECODER WORKBENCH
            </p>
            <h1 className="font-editorial text-3xl font-light tracking-[-0.02em] text-[#F3F5F4]">
              Scan and decrypt a GhostPixel image
            </h1>
            <p className="text-xs text-[#89949B]">
              Upload a received PNG to inspect RGB channels, authenticate the container with
              your passphrase, and recover hidden messages or files locally.
            </p>
          </header>

          <div className="flex-1">
            <DecoderWorkspace />
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
