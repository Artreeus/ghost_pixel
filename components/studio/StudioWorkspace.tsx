'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lock, Unlock } from 'lucide-react';
import { Sidebar } from '@/components/layout/Sidebar';
import { EncoderWorkspace } from '@/components/encoder/EncoderWorkspace';
import { DecoderWorkspace } from '@/components/decoder/DecoderWorkspace';
import { DARKROOM_EASE } from '@/components/shared/MotionPrimitives';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function StudioWorkspace() {
  const [mode, setMode] = React.useState<'encode' | 'decode'>('encode');
  const [handedOffFile, setHandedOffFile] = React.useState<File | null>(null);

  const handleSendToDecoder = React.useCallback((file: File) => {
    setHandedOffFile(file);
    setMode('decode');
  }, []);

  const handleConsumedFile = React.useCallback(() => {
    setHandedOffFile(null);
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1 border-x border-[#252D33]">
      <Sidebar activeMode={mode} onModeChange={setMode} />

      <main className="flex-1 min-w-0">
        <Tabs
          value={mode}
          onValueChange={(v) => setMode(v as 'encode' | 'decode')}
          className="flex h-full flex-col"
        >
          <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#252D33] bg-[#0B0E11] px-5 py-6 sm:px-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: DARKROOM_EASE }}
                className="space-y-1.5"
              >
                <p className="font-mono text-[11px] tracking-[0.06em] text-[#38D996]">
                  GHOSTPIXEL STUDIO
                </p>
                <h1 className="font-editorial text-3xl font-light tracking-[-0.02em] text-[#F3F5F4]">
                  {mode === 'encode'
                    ? 'Encode encrypted payload'
                    : 'Decode and verify image'}
                </h1>
                <p className="text-xs text-[#89949B]">
                  {mode === 'encode'
                    ? 'Embed encrypted messages, links, contacts, and files into lossless PNG pixel channels.'
                    : 'Inspect an image for a GhostPixel container and decrypt its hidden payload locally.'}
                </p>
              </motion.div>
            </AnimatePresence>

            <TabsList aria-label="Studio workspace mode">
              <TabsTrigger value="encode">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Encode</span>
              </TabsTrigger>
              <TabsTrigger value="decode">
                <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Decode</span>
              </TabsTrigger>
            </TabsList>
          </header>

          <TabsContent value="encode" className="mt-0 flex-1">
            <motion.div
              key="studio-encode"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: DARKROOM_EASE }}
              className="h-full"
            >
              <EncoderWorkspace onSendToDecoder={handleSendToDecoder} />
            </motion.div>
          </TabsContent>
          <TabsContent value="decode" className="mt-0 flex-1">
            <motion.div
              key="studio-decode"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: DARKROOM_EASE }}
              className="h-full"
            >
              <DecoderWorkspace
                initialFile={handedOffFile}
                onConsumedInitialFile={handleConsumedFile}
              />
            </motion.div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
