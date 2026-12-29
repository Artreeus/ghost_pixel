'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff, Unlock } from 'lucide-react';
import { DARKROOM_EASE } from '@/components/shared/MotionPrimitives';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

interface PasswordPromptProps {
  onDecrypt: (password: string) => void;
  decrypting: boolean;
  errorText?: string;
}

export function PasswordPrompt({
  onDecrypt,
  decrypting,
  errorText,
}: PasswordPromptProps) {
  const [password, setPassword] = React.useState('');
  const [visible, setVisible] = React.useState(false);
  const [attemptCount, setAttemptCount] = React.useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || decrypting) return;
    setAttemptCount((c) => c + 1);
    onDecrypt(password);
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: DARKROOM_EASE }}
      className="p-5 sm:p-7 space-y-5"
    >
      <div className="space-y-1 border-b border-[#252D33] pb-4">
        <h2 className="font-mono text-xs font-medium tracking-[0.04em] text-[#F3F5F4]">
          02 · DECRYPTION PASSPHRASE
        </h2>
        <p className="text-xs text-[#89949B]">
          Enter the passphrase shared by the sender. Key derivation and decryption execute
          locally in your browser.
        </p>
      </div>

      <motion.div
        key={errorText ? `err-${attemptCount}` : 'ok'}
        animate={errorText ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0 }}
        transition={{ duration: 0.32, ease: 'easeOut' }}
        className="space-y-1.5"
      >
        <Label htmlFor="decode-password">Passphrase</Label>
        <div className="relative flex items-center">
          <Input
            id="decode-password"
            type={visible ? 'text' : 'password'}
            value={password}
            disabled={decrypting}
            autoComplete="off"
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password to unlock payload"
            className="pr-10 font-mono text-xs"
          />
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="absolute right-2 inline-flex h-7 w-7 items-center justify-center rounded-[2px] text-[#89949B] hover:bg-[#1C232A] hover:text-[#F3F5F4] cursor-pointer"
          >
            {visible ? (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
        <AnimatePresence>
          {errorText && (
            <motion.p
              key="decode-err"
              role="alert"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: DARKROOM_EASE }}
              className="text-xs text-[#F06464]"
            >
              {errorText}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      <Button type="submit" disabled={!password || decrypting}>
        <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{decrypting ? 'Decrypting payload...' : 'Decrypt Hidden Content'}</span>
      </Button>
    </motion.form>
  );
}
