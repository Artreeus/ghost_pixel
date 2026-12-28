'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Layers, Lock, Unlock } from 'lucide-react';
import { PrivacyIndicator } from '@/components/shared/PrivacyIndicator';
import { cn } from '@/lib/utils';

interface SidebarProps {
  activeMode?: 'encode' | 'decode';
  onModeChange?: (mode: 'encode' | 'decode') => void;
}

export function Sidebar({ activeMode, onModeChange }: SidebarProps) {
  const pathname = usePathname();
  const isStudio = pathname === '/studio';

  return (
    <aside
      aria-label="Studio navigation"
      className="hidden lg:flex w-60 shrink-0 flex-col justify-between border-r border-[#252D33] bg-[#0B0E11]"
    >
      <div className="divide-y divide-[#252D33]">
        <div className="p-5 space-y-1.5">
          <p className="px-2 pb-1.5 font-mono text-[11px] text-[#6E7B82]">
            Operations
          </p>

          {isStudio && onModeChange ? (
            <>
              <button
                type="button"
                onClick={() => onModeChange('encode')}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-[2px] px-2.5 py-2 text-[13px] font-medium transition-colors cursor-pointer',
                  activeMode === 'encode'
                    ? 'bg-[#151A1F] text-[#F3F5F4] border border-[#252D33]'
                    : 'text-[#89949B] hover:text-[#F3F5F4] border border-transparent'
                )}
              >
                <Lock
                  className={cn(
                    'h-3.5 w-3.5 shrink-0',
                    activeMode === 'encode' ? 'text-[#38D996]' : 'text-[#6E7B82]'
                  )}
                  aria-hidden="true"
                />
                <span>Encode payload</span>
              </button>
              <button
                type="button"
                onClick={() => onModeChange('decode')}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-[2px] px-2.5 py-2 text-[13px] font-medium transition-colors cursor-pointer',
                  activeMode === 'decode'
                    ? 'bg-[#151A1F] text-[#F3F5F4] border border-[#252D33]'
                    : 'text-[#89949B] hover:text-[#F3F5F4] border border-transparent'
                )}
              >
                <Unlock
                  className={cn(
                    'h-3.5 w-3.5 shrink-0',
                    activeMode === 'decode' ? 'text-[#38D996]' : 'text-[#6E7B82]'
                  )}
                  aria-hidden="true"
                />
                <span>Decode image</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/studio"
                className={cn(
                  'flex items-center gap-2.5 rounded-[2px] px-2.5 py-2 text-[13px] font-medium transition-colors',
                  pathname === '/studio'
                    ? 'bg-[#151A1F] text-[#F3F5F4] border border-[#252D33]'
                    : 'text-[#89949B] hover:text-[#F3F5F4] border border-transparent'
                )}
              >
                <Layers
                  className={cn(
                    'h-3.5 w-3.5 shrink-0',
                    pathname === '/studio' ? 'text-[#38D996]' : 'text-[#6E7B82]'
                  )}
                  aria-hidden="true"
                />
                <span>Unified studio</span>
              </Link>
              <Link
                href="/encode"
                className={cn(
                  'flex items-center gap-2.5 rounded-[2px] px-2.5 py-2 text-[13px] font-medium transition-colors',
                  pathname === '/encode'
                    ? 'bg-[#151A1F] text-[#F3F5F4] border border-[#252D33]'
                    : 'text-[#89949B] hover:text-[#F3F5F4] border border-transparent'
                )}
              >
                <Lock
                  className={cn(
                    'h-3.5 w-3.5 shrink-0',
                    pathname === '/encode' ? 'text-[#38D996]' : 'text-[#6E7B82]'
                  )}
                  aria-hidden="true"
                />
                <span>Encode workspace</span>
              </Link>
              <Link
                href="/decode"
                className={cn(
                  'flex items-center gap-2.5 rounded-[2px] px-2.5 py-2 text-[13px] font-medium transition-colors',
                  pathname === '/decode'
                    ? 'bg-[#151A1F] text-[#F3F5F4] border border-[#252D33]'
                    : 'text-[#89949B] hover:text-[#F3F5F4] border border-transparent'
                )}
              >
                <Unlock
                  className={cn(
                    'h-3.5 w-3.5 shrink-0',
                    pathname === '/decode' ? 'text-[#38D996]' : 'text-[#6E7B82]'
                  )}
                  aria-hidden="true"
                />
                <span>Decode workspace</span>
              </Link>
            </>
          )}
        </div>

        <div className="p-5 space-y-1.5">
          <p className="px-2 pb-1.5 font-mono text-[11px] text-[#6E7B82]">
            Reference
          </p>
          <Link
            href="/about"
            className="flex items-center gap-2.5 rounded-[2px] px-2.5 py-2 text-[13px] font-medium text-[#89949B] transition-colors hover:text-[#F3F5F4]"
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#6E7B82]" aria-hidden="true" />
            <span>Security &amp; format</span>
          </Link>
        </div>

        <div className="p-5 space-y-2 text-xs text-[#89949B]">
          <p className="font-mono text-[11px] text-[#F3F5F4]">Transmission rule</p>
          <p className="leading-relaxed">
            Deliver exported PNGs strictly as original file attachments. Resizing,
            screenshots, or messaging compression destroys embedded pixel bits.
          </p>
        </div>
      </div>

      <div className="border-t border-[#252D33] p-5">
        <PrivacyIndicator compact />
      </div>
    </aside>
  );
}
