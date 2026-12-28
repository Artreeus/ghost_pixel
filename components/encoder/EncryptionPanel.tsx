'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Eye, EyeOff, KeyRound, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import {
  evaluatePasswordStrength,
  generateSecurePassword,
  PBKDF2_MIN_ITERATIONS,
} from '@/lib/crypto/key-derivation';
import { DARKROOM_EASE } from '@/components/shared/MotionPrimitives';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

interface EncryptionPanelProps {
  password: string;
  confirmPassword: string;
  onPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  disabled?: boolean;
}

export function EncryptionPanel({
  password,
  confirmPassword,
  onPasswordChange,
  onConfirmPasswordChange,
  disabled = false,
}: EncryptionPanelProps) {
  const [showPassword, setShowPassword] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const strength = React.useMemo(() => evaluatePasswordStrength(password), [password]);
  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  const handleGenerate = () => {
    const generated = generateSecurePassword(20);
    onPasswordChange(generated);
    onConfirmPasswordChange(generated);
    setShowPassword(true);
    toast.success('Generated 20-character high-entropy passphrase');
  };

  const handleCopyPassword = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      toast.success('Passphrase copied to clipboard');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Clipboard access unavailable in this browser.');
    }
  };

  const segmentColors = [
    'bg-[#F06464]',
    'bg-[#E58A3C]',
    'bg-[#E5C13C]',
    'bg-[#76E5B2]',
    'bg-[#38D996]',
  ];

  return (
    <section className="p-5 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#252D33] pb-4">
        <div className="space-y-1">
          <h2 className="font-mono text-xs font-medium tracking-[0.04em] text-[#F3F5F4]">
            03 · ENCRYPTION PASSPHRASE
          </h2>
          <p className="font-mono text-[11px] text-[#89949B]">
            AES-256-GCM · PBKDF2-SHA256 ({PBKDF2_MIN_ITERATIONS.toLocaleString()} iterations) ·
            Fresh 16B salt &amp; 12B IV
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={disabled}
          onClick={handleGenerate}
        >
          <RefreshCw className="h-3 w-3" aria-hidden="true" />
          <span>Generate secure password</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="encode-password">Password</Label>
          <div className="relative flex items-center">
            <Input
              id="encode-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              disabled={disabled}
              autoComplete="new-password"
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="Enter encryption password"
              className="pr-20 font-mono text-xs"
            />
            <div className="absolute right-1.5 flex items-center gap-0.5">
              {password && (
                <button
                  type="button"
                  onClick={handleCopyPassword}
                  aria-label="Copy password"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] text-[#89949B] hover:bg-[#1C232A] hover:text-[#F3F5F4] cursor-pointer"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#38D996]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] text-[#89949B] hover:bg-[#1C232A] hover:text-[#F3F5F4] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="encode-confirm-password">Confirm password</Label>
          <Input
            id="encode-confirm-password"
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            disabled={disabled}
            autoComplete="new-password"
            onChange={(e) => onConfirmPasswordChange(e.target.value)}
            placeholder="Re-enter encryption password"
            className="font-mono text-xs"
          />
          <AnimatePresence>
            {passwordsMismatch && (
              <motion.p
                key="pw-mismatch"
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: DARKROOM_EASE }}
                className="text-xs text-[#F06464]"
              >
                Passwords do not match.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Password strength meter */}
      <div className="space-y-2.5 rounded-[2px] border border-[#252D33] bg-[#0B0E11] p-3.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[#89949B]">
            <KeyRound className="h-3.5 w-3.5 text-[#38D996]" aria-hidden="true" />
            <span>Password strength:</span>
            <strong className="font-mono text-[#F3F5F4]">{strength.label}</strong>
          </span>
          <span className="font-mono text-[11px] tabular-nums text-[#89949B]">
            ~{strength.entropyBits} bits
          </span>
        </div>

        <div className="grid grid-cols-5 gap-1" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((idx) => {
            const active = Boolean(password) && idx <= strength.score;
            return (
              <div key={idx} className="h-1 overflow-hidden rounded-[1px] bg-[#1A2128]">
                <motion.div
                  initial={false}
                  animate={{ scaleX: active ? 1 : 0 }}
                  transition={{
                    duration: 0.24,
                    delay: active ? idx * 0.035 : 0,
                    ease: DARKROOM_EASE,
                  }}
                  className={`h-full w-full origin-left ${segmentColors[strength.score]}`}
                />
              </div>
            );
          })}
        </div>

        <p className="text-xs text-[#89949B]">{strength.feedback}</p>
      </div>

      <p className="font-mono text-[11px] text-[#6E7B82]">
        Passwords are never stored or transmitted. If you lose this password, the embedded
        data cannot be recovered.
      </p>
    </section>
  );
}
