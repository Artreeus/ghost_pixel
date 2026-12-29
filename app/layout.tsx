import type { Metadata } from 'next';
import { Toaster } from '@/components/ui/sonner';
import { MotionProvider } from '@/components/shared/MotionPrimitives';
import './globals.css';

export const metadata: Metadata = {
  title: 'GhostPixel — Private Image Steganography & Encryption Studio',
  description:
    'Hide encrypted messages, links, notes, and files inside ordinary images. Share privately. Reveal only to those who know how.',
  openGraph: {
    title: 'GhostPixel — Some things are better left unseen.',
    description:
      'Hide encrypted messages, links, notes, and files inside ordinary images. Share privately. Reveal only to those who know how.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GhostPixel — Private Image Steganography & Encryption Studio',
    description:
      'Hide encrypted messages, links, notes, and files inside ordinary images. Share privately. Reveal only to those who know how.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;1,9..144,300;1,9..144,400&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#090B0D] text-[#F3F5F4] selection:bg-[#38D996] selection:text-[#090B0D] overflow-x-hidden"
      >
        <MotionProvider>
          {children}
          <Toaster />
        </MotionProvider>
      </body>
    </html>
  );
}
