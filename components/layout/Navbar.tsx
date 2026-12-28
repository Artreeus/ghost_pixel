'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { PrivacyIndicator } from '@/components/shared/PrivacyIndicator';
import { DARKROOM_EASE } from '@/components/shared/MotionPrimitives';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/studio', label: 'Studio' },
  { href: '/encode', label: 'Encode' },
  { href: '/decode', label: 'Decode' },
  { href: '/about', label: 'How it works' },
];

export function Navbar() {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = React.useState<string | null>(null);
  const mobileOpen = openForPath === pathname;

  return (
    <header className="sticky top-0 z-40 border-b border-[#252D33] bg-[#090B0D]">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 border-x border-[#252D33] px-5 sm:px-8">
        {/* Zone 1: Editorial wordmark */}
        <Link
          href="/"
          className="group inline-flex items-baseline gap-0.5 text-xl tracking-[-0.02em] text-[#F3F5F4] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38D996]"
        >
          <span className="font-editorial font-normal">Ghost</span>
          <span className="font-editorial italic font-light text-[#38D996] transition-colors duration-200 group-hover:text-[#76E5B2]">
            Pixel
          </span>
        </Link>

        {/* Zone 2: Single-line architectural navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative py-1 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38D996]',
                  active
                    ? 'text-[#F3F5F4]'
                    : 'text-[#89949B] hover:text-[#F3F5F4]'
                )}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                    className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#38D996]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Privacy indicator + mobile trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <PrivacyIndicator className="hidden lg:inline-flex" />
          <PrivacyIndicator compact className="hidden sm:inline-flex lg:hidden" />

          <button
            type="button"
            onClick={() => setOpenForPath((prev) => (prev === pathname ? null : pathname))}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#252D33] bg-[#111519] text-[#F3F5F4] md:hidden cursor-pointer transition-colors hover:border-[#38D996]"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            key="mobile-nav-drawer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: DARKROOM_EASE }}
            className="overflow-hidden border-t border-[#252D33] bg-[#0D1013] md:hidden"
          >
            <div className="px-5 py-4">
              <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#252D33]">
                {NAV_ITEMS.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'flex h-11 items-center text-sm font-medium transition-colors',
                        active ? 'text-[#38D996]' : 'text-[#B8C2C8] hover:text-[#F3F5F4]'
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-3 border-t border-[#252D33] pt-3">
                <PrivacyIndicator />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
