'use client';

import * as React from 'react';
import { Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileDropzoneProps {
  accept: string;
  onFileSelected: (file: File) => void;
  title: string;
  subtitle: string;
  helperText?: string;
  disabled?: boolean;
  inputId?: string;
  ariaLabel?: string;
  className?: string;
  children?: React.ReactNode;
}

export function FileDropzone({
  accept,
  onFileSelected,
  title,
  subtitle,
  helperText,
  disabled = false,
  inputId,
  ariaLabel,
  className,
  children,
}: FileDropzoneProps) {
  const generatedId = React.useId();
  const id = inputId ?? generatedId;
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelected(file);
    e.target.value = '';
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'relative gp-grid-fine border transition-colors duration-150 px-6 py-10 text-center rounded-[2px]',
        isDragging
          ? 'border-[#38D996] bg-[#101815]'
          : 'border-[#252D33] hover:border-[#3A464F]',
        disabled && 'opacity-50 pointer-events-none',
        className
      )}
    >
      {/* Optical registration corner brackets */}
      <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 h-2.5 w-2.5 border-l border-t border-[#38D996]/70" />
      <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 h-2.5 w-2.5 border-r border-t border-[#38D996]/70" />
      <span aria-hidden="true" className="pointer-events-none absolute left-2 bottom-2 h-2.5 w-2.5 border-l border-b border-[#38D996]/70" />
      <span aria-hidden="true" className="pointer-events-none absolute right-2 bottom-2 h-2.5 w-2.5 border-r border-b border-[#38D996]/70" />

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={handleChange}
        aria-label={ariaLabel ?? title}
        className="sr-only"
      />

      <div className="flex flex-col items-center gap-3.5">
        <div className="flex h-10 w-10 items-center justify-center border border-[#252D33] bg-[#090B0D] text-[#F3F5F4] rounded-[2px]">
          <Upload className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#F3F5F4]">{title}</p>
          <p className="font-mono text-[11px] text-[#89949B]">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-9 items-center justify-center rounded-[2px] bg-[#F3F5F4] px-4 text-xs font-semibold text-[#090B0D] transition-colors hover:bg-[#DCE2E0] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38D996] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Browse files
          </button>
          {children}
        </div>

        {helperText && (
          <p className="pt-1 font-mono text-[11px] text-[#6E7B82]">{helperText}</p>
        )}
      </div>
    </div>
  );
}
