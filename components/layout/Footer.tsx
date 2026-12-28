import Link from 'next/link';
import { PrivacyIndicator } from '@/components/shared/PrivacyIndicator';

export function Footer() {
  return (
    <footer className="border-t border-[#252D33] bg-[#090B0D]">
      <div className="mx-auto max-w-[1440px] border-x border-[#252D33]">
        <div className="grid grid-cols-1 divide-y divide-[#252D33] md:grid-cols-12 md:divide-x md:divide-y-0">
          <div className="p-6 sm:p-8 md:col-span-6 space-y-3">
            <Link
              href="/"
              className="inline-flex items-baseline gap-0.5 text-lg tracking-[-0.02em] text-[#F3F5F4]"
            >
              <span className="font-editorial">Ghost</span>
              <span className="font-editorial italic text-[#38D996]">Pixel</span>
            </Link>
            <p className="max-w-md text-xs leading-relaxed text-[#89949B]">
              Browser-native image steganography and AES-256-GCM encryption studio.
              Zero server uploads, zero accounts, zero external APIs.
            </p>
            <div className="pt-1">
              <PrivacyIndicator />
            </div>
          </div>

          <div className="p-6 sm:p-8 md:col-span-3 space-y-3 text-xs">
            <p className="font-mono text-[11px] text-[#6E7B82]">Workspaces</p>
            <ul className="space-y-2 text-[#B8C2C8]">
              <li>
                <Link href="/studio" className="hover:text-[#F3F5F4] transition-colors">
                  Unified Studio
                </Link>
              </li>
              <li>
                <Link href="/encode" className="hover:text-[#F3F5F4] transition-colors">
                  Encode Photograph
                </Link>
              </li>
              <li>
                <Link href="/decode" className="hover:text-[#F3F5F4] transition-colors">
                  Decode Received PNG
                </Link>
              </li>
            </ul>
          </div>

          <div className="p-6 sm:p-8 md:col-span-3 space-y-3 text-xs">
            <p className="font-mono text-[11px] text-[#6E7B82]">Specification</p>
            <ul className="space-y-2 text-[#B8C2C8]">
              <li>
                <Link href="/about" className="hover:text-[#F3F5F4] transition-colors">
                  How it works
                </Link>
              </li>
              <li>
                <Link
                  href="/about#container-spec"
                  className="hover:text-[#F3F5F4] transition-colors"
                >
                  Binary container v1
                </Link>
              </li>
              <li>
                <Link
                  href="/about#sharing-guidelines"
                  className="hover:text-[#F3F5F4] transition-colors"
                >
                  Transmission discipline
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-[#252D33] px-6 py-4 text-[11px] text-[#6E7B82] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>GhostPixel — Some things are better left unseen.</p>
          <p className="font-mono">AES-256-GCM · PBKDF2-SHA256 · RGB-LSB · Lossless PNG</p>
        </div>
      </div>
    </footer>
  );
}
