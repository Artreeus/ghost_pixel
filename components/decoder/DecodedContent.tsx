'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  MessageSquare,
  Paperclip,
  Phone,
  Trash2,
  UserSquare2,
} from 'lucide-react';
import { toast } from 'sonner';
import type { ContentBlock, DecodedPayload } from '@/types';
import { blockTypeLabel, isSafeHttpUrl } from '@/lib/payload/validator';
import {
  formatBytes,
  formatDecodedPayloadSummary,
  triggerBinaryDownload,
  triggerTextDownload,
} from '@/lib/utils/file-utils';
import { DARKROOM_EASE } from '@/components/shared/MotionPrimitives';
import { Button } from '@/components/ui/button';

interface DecodedContentProps {
  payload: DecodedPayload;
  onClearSession: () => void;
}

function CopyButton({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(`${label} copied`);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error('Clipboard permission denied.');
    }
  };

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      onClick={handleCopy}
      aria-label={`Copy ${label}`}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-[#38D996]" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{copied ? 'Copied' : 'Copy'}</span>
    </Button>
  );
}

function blockIcon(type: ContentBlock['type']) {
  switch (type) {
    case 'text':
      return MessageSquare;
    case 'note':
      return FileText;
    case 'url':
      return Globe;
    case 'email':
      return Mail;
    case 'phone':
      return Phone;
    case 'contact':
      return UserSquare2;
    case 'file':
      return Paperclip;
  }
}

export function DecodedContent({
  payload,
  onClearSession,
}: DecodedContentProps) {
  const attachments = payload.blocks.filter((b) => b.type === 'file' && b.attachment);

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(formatDecodedPayloadSummary(payload));
      toast.success('All recovered text data copied to clipboard');
    } catch {
      toast.error('Clipboard access unavailable.');
    }
  };

  const handleExportReport = () => {
    triggerTextDownload(
      formatDecodedPayloadSummary(payload),
      `ghostpixel-recovered-${new Date().toISOString().slice(0, 10)}.txt`
    );
    toast.success('Exported recovered summary as TXT');
  };

  const handleDownloadAllAttachments = () => {
    for (const block of attachments) {
      if (block.attachment) {
        triggerBinaryDownload(
          block.attachment.data,
          block.attachment.filename,
          block.attachment.mimeType
        );
      }
    }
    toast.success(`Downloaded ${attachments.length} attachment(s)`);
  };

  return (
    <motion.section
      data-testid="recovered-content-viewer"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: DARKROOM_EASE }}
      className="p-5 sm:p-7 space-y-6"
    >
      {/* Header & bulk actions */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#252D33] pb-5">
        <div className="space-y-1.5">
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#38D996]">
            03 · Authenticated Plaintext
          </p>
          <h2 className="font-editorial text-2xl font-light tracking-[-0.02em] text-[#F3F5F4]">
            Recovered Content{' '}
            <span className="font-mono text-sm font-normal text-[#89949B]">
              ({payload.blocks.length} {payload.blocks.length === 1 ? 'block' : 'blocks'})
            </span>
          </h2>
          <p className="font-mono text-[11px] text-[#89949B]">
            Encoded: {new Date(payload.createdAt).toLocaleString()} · Rendered strictly as
            untrusted plaintext
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={handleCopyAll}>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy all</span>
          </Button>
          {attachments.length > 0 && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleDownloadAllAttachments}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download attachments ({attachments.length})</span>
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={handleExportReport}>
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export recovered data</span>
          </Button>
          <Button type="button" variant="destructive" size="sm" onClick={onClearSession}>
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear session</span>
          </Button>
        </div>
      </div>

      {/* Block items */}
      <div className="space-y-4">
        {payload.blocks.map((block, idx) => {
          const Icon = blockIcon(block.type);
          return (
            <motion.article
              key={block.id}
              data-testid={`recovered-block-${idx}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.28,
                delay: Math.min(idx * 0.06, 0.3),
                ease: DARKROOM_EASE,
              }}
              className="rounded-[2px] border border-[#252D33] bg-[#0B0E11]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#252D33] bg-[#060809] px-4 py-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.04em] text-[#89949B]">
                    <span className="text-[#38D996]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true" className="text-[#252D33]">
                      /
                    </span>
                    <Icon className="h-3 w-3 text-[#38D996] shrink-0" aria-hidden="true" />
                    <span>{blockTypeLabel(block.type)}</span>
                  </div>
                  <h3 className="text-sm font-medium text-[#F3F5F4] break-words">
                    {block.title || blockTypeLabel(block.type)}
                  </h3>
                  {block.description && (
                    <p className="text-xs text-[#89949B] break-words">{block.description}</p>
                  )}
                </div>

                {(block.type === 'text' || block.type === 'note') && block.text && (
                  <div className="flex items-center gap-2">
                    <CopyButton value={block.text} label={block.title || 'message'} />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        triggerTextDownload(
                          block.text ?? '',
                          `${(block.title || 'message').replace(/[^a-zA-Z0-9._-]/g, '_')}.txt`
                        )
                      }
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download TXT</span>
                    </Button>
                  </div>
                )}

                {block.type === 'email' && block.email && (
                  <CopyButton value={block.email} label="email address" />
                )}

                {block.type === 'phone' && block.phone && (
                  <CopyButton value={block.phone} label="phone number" />
                )}
              </div>

              <div className="p-4">
                {/* Text / Note content (escaped React text node, never dangerouslySetInnerHTML) */}
                {(block.type === 'text' || block.type === 'note') && (
                  <pre className="whitespace-pre-wrap break-words rounded-[2px] border border-[#252D33] bg-[#060809] p-3.5 font-sans text-sm leading-relaxed text-[#F3F5F4]">
                    {block.text}
                  </pre>
                )}

                {/* URL content with scheme validation & explicit Open Link anchor */}
                {block.type === 'url' && block.url && (
                  <div className="space-y-3">
                    <p className="break-all rounded-[2px] border border-[#252D33] bg-[#060809] p-3 font-mono text-xs text-[#76E5B2]">
                      {block.url}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <CopyButton value={block.url} label="URL" />
                      {isSafeHttpUrl(block.url) ? (
                        <Button asChild size="sm" variant="stark">
                          <a
                            href={block.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Open Link</span>
                          </a>
                        </Button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs text-[#F06464]">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Unsafe URL scheme blocked</span>
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Email */}
                {block.type === 'email' && block.email && (
                  <p className="font-mono text-sm text-[#F3F5F4] break-all">{block.email}</p>
                )}

                {/* Phone */}
                {block.type === 'phone' && block.phone && (
                  <p className="font-mono text-sm text-[#F3F5F4] break-all">{block.phone}</p>
                )}

                {/* Contact card with individual copy actions */}
                {block.type === 'contact' && block.contact && (
                  <dl className="divide-y divide-[#252D33] rounded-[2px] border border-[#252D33] bg-[#060809] text-xs">
                    {(
                      [
                        ['Name', block.contact.name],
                        ['Organization', block.contact.organization],
                        ['Email', block.contact.email],
                        ['Phone', block.contact.phone],
                        ['Address', block.contact.address],
                        ['Notes', block.contact.notes],
                      ] as const
                    )
                      .filter(([, val]) => val && val.trim().length > 0)
                      .map(([fieldLabel, val]) => (
                        <div
                          key={fieldLabel}
                          className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <dt className="font-mono text-[11px] text-[#89949B]">
                              {fieldLabel}
                            </dt>
                            <dd className="mt-0.5 text-sm text-[#F3F5F4] break-words">
                              {val}
                            </dd>
                          </div>
                          <CopyButton value={val} label={fieldLabel} />
                        </div>
                      ))}
                  </dl>
                )}

                {/* Binary File Attachment */}
                {block.type === 'file' && block.attachment && (
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-[2px] border border-[#252D33] bg-[#060809] p-3.5">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-sm font-medium text-[#F3F5F4] truncate">
                        {block.attachment.filename}
                      </p>
                      <p className="font-mono text-xs text-[#89949B] tabular-nums">
                        {block.attachment.mimeType} · {formatBytes(block.attachment.size)}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        triggerBinaryDownload(
                          block.attachment!.data,
                          block.attachment!.filename,
                          block.attachment!.mimeType
                        )
                      }
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download original file</span>
                    </Button>
                  </div>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>
    </motion.section>
  );
}
