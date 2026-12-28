'use client';

import { Toaster as Sonner } from 'sonner';

export function Toaster() {
  return (
    <Sonner
      theme="dark"
      position="bottom-right"
      toastOptions={{
        style: {
          background: '#111519',
          border: '1px solid #252D33',
          color: '#F3F5F4',
          borderRadius: '2px',
          fontFamily: '"IBM Plex Mono", ui-monospace, monospace',
          fontSize: '12px',
        },
      }}
    />
  );
}
