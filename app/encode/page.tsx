import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Sidebar } from '@/components/layout/Sidebar';
import { EncoderWorkspace } from '@/components/encoder/EncoderWorkspace';

export default function EncodePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#090B0D] text-[#F3F5F4]">
      <Navbar />

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 border-x border-[#252D33]">
        <Sidebar />

        <main className="flex-1 min-w-0 flex flex-col">
          <header className="space-y-1.5 border-b border-[#252D33] bg-[#0B0E11] px-5 py-6 sm:px-8">
            <p className="font-mono text-[11px] tracking-[0.06em] text-[#38D996]">
              ENCODER WORKBENCH
            </p>
            <h1 className="font-editorial text-3xl font-light tracking-[-0.02em] text-[#F3F5F4]">
              Hide encrypted information inside an image
            </h1>
            <p className="text-xs text-[#89949B]">
              Upload a photograph, compose secret content blocks, set a passphrase, and export
              a lossless PNG locally.
            </p>
          </header>

          <div className="flex-1">
            <EncoderWorkspace />
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
