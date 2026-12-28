'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  FileText,
  Globe,
  Mail,
  MessageSquare,
  Paperclip,
  Phone,
  Plus,
  Trash2,
  UserSquare2,
} from 'lucide-react';
import { toast } from 'sonner';
import type { ContentBlock, ContentBlockType } from '@/types';
import { blockTypeLabel } from '@/lib/payload/validator';
import { formatBytes, readFileAsUint8Array } from '@/lib/utils/file-utils';
import { createBlockId, validateAttachmentFile } from '@/lib/utils/validation';
import { DARKROOM_EASE } from '@/components/shared/MotionPrimitives';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

interface ContentEditorProps {
  blocks: ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
  disabled?: boolean;
}

const BLOCK_TYPES: {
  type: ContentBlockType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { type: 'text', label: 'Text', icon: MessageSquare },
  { type: 'note', label: 'Note', icon: FileText },
  { type: 'url', label: 'URL', icon: Globe },
  { type: 'email', label: 'Email', icon: Mail },
  { type: 'phone', label: 'Phone', icon: Phone },
  { type: 'contact', label: 'Contact', icon: UserSquare2 },
  { type: 'file', label: 'Attachment', icon: Paperclip },
];

export function createEmptyBlock(type: ContentBlockType): ContentBlock {
  const id = createBlockId();
  switch (type) {
    case 'text':
      return { id, type, title: 'Secret message', description: '', text: '' };
    case 'note':
      return { id, type, title: 'Private note', description: '', text: '' };
    case 'url':
      return { id, type, title: 'Private link', description: '', url: '' };
    case 'email':
      return { id, type, title: 'Email contact', description: '', email: '' };
    case 'phone':
      return { id, type, title: 'Phone number', description: '', phone: '' };
    case 'contact':
      return {
        id,
        type,
        title: 'Contact details',
        description: '',
        contact: {
          name: '',
          email: '',
          phone: '',
          organization: '',
          address: '',
          notes: '',
        },
      };
    case 'file':
      return { id, type, title: 'File attachment', description: '' };
  }
}

export function ContentEditor({ blocks, onChange, disabled = false }: ContentEditorProps) {
  const attachmentSizeTotal = blocks.reduce(
    (sum, b) => sum + (b.attachment?.size ?? 0),
    0
  );

  const addBlock = (type: ContentBlockType) => {
    onChange([...blocks, createEmptyBlock(type)]);
  };

  const updateBlock = (id: string, patch: Partial<ContentBlock>) => {
    onChange(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const removeBlock = (id: string) => {
    onChange(blocks.filter((b) => b.id !== id));
  };

  const handleAttachmentUpload = async (blockId: string, file: File) => {
    const err = validateAttachmentFile(file);
    if (err) {
      toast.error(err);
      return;
    }
    try {
      const bytes = await readFileAsUint8Array(file);
      updateBlock(blockId, {
        title: blocks.find((b) => b.id === blockId)?.title || file.name,
        attachment: {
          filename: file.name,
          mimeType: file.type || 'application/octet-stream',
          size: bytes.byteLength,
          data: bytes,
        },
      });
      toast.success(`Attached ${file.name} (${formatBytes(bytes.byteLength)})`);
    } catch {
      toast.error('Failed to read selected attachment.');
    }
  };

  return (
    <section className="p-5 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#252D33] pb-4">
        <div className="space-y-1">
          <h2 className="font-mono text-xs font-medium tracking-[0.04em] text-[#F3F5F4]">
            02 · SECRET CONTENT BLOCKS
          </h2>
          <p className="text-xs text-[#89949B]">
            Add one or more messages, links, contacts, or binary files to embed in this image.
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums text-[#89949B]">
          <span>
            {blocks.length} {blocks.length === 1 ? 'block' : 'blocks'}
          </span>
          {attachmentSizeTotal > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#F3F5F4]">
                Attachments: {formatBytes(attachmentSizeTotal)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Add block toolbar */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-[11px] text-[#6E7B82] mr-1.5">Add block:</span>
        {BLOCK_TYPES.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.type}
              type="button"
              disabled={disabled}
              onClick={() => addBlock(item.type)}
              className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#252D33] bg-[#0B0E11] px-2.5 text-xs font-medium text-[#B8C2C8] transition-colors hover:border-[#38D996] hover:text-[#38D996] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38D996] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Plus className="h-3 w-3 text-[#38D996]" aria-hidden="true" />
              <Icon className="h-3 w-3" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Block list */}
      {blocks.length === 0 ? (
        <div className="rounded-[2px] border border-dashed border-[#252D33] bg-[#0B0E11] p-8 text-center space-y-3">
          <p className="text-sm text-[#89949B]">No content blocks added yet.</p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled}
            onClick={() => addBlock('text')}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add first text message</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {blocks.map((block, index) => (
              <motion.div
                key={block.id}
                layout="position"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: DARKROOM_EASE }}
                data-testid={`content-block-${index}`}
                className="rounded-[2px] border border-[#252D33] bg-[#0B0E11]"
              >
              <div className="flex items-center justify-between gap-3 border-b border-[#252D33] bg-[#060809] px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono text-[#38D996]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true" className="text-[#252D33]">
                    /
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-[#F3F5F4]">
                    {blockTypeLabel(block.type)}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => removeBlock(block.id)}
                  aria-label={`Delete block ${index + 1} (${block.title || blockTypeLabel(block.type)})`}
                  className="inline-flex h-7 items-center gap-1 rounded-[2px] px-2 font-mono text-[11px] text-[#89949B] transition-colors hover:bg-[#2A1517] hover:text-[#F06464] cursor-pointer disabled:opacity-40"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>

              <div className="p-4 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor={`block-title-${block.id}`}>Title</Label>
                    <Input
                      id={`block-title-${block.id}`}
                      value={block.title}
                      disabled={disabled}
                      onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                      placeholder="Custom block title"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`block-desc-${block.id}`}>
                      Description (optional)
                    </Label>
                    <Input
                      id={`block-desc-${block.id}`}
                      value={block.description}
                      disabled={disabled}
                      onChange={(e) =>
                        updateBlock(block.id, { description: e.target.value })
                      }
                      placeholder="Context or handling note"
                    />
                  </div>
                </div>

                {(block.type === 'text' || block.type === 'note') && (
                  <div className="space-y-1.5">
                    <Label htmlFor={`block-text-${block.id}`}>
                      {block.type === 'note' ? 'Private note content' : 'Message content'}
                    </Label>
                    <Textarea
                      id={`block-text-${block.id}`}
                      value={block.text ?? ''}
                      disabled={disabled}
                      onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                      placeholder={
                        block.type === 'note'
                          ? 'Write private notes, recovery phrases, or instructions...'
                          : 'Enter the secret message to conceal inside the image...'
                      }
                      rows={4}
                    />
                  </div>
                )}

                {block.type === 'url' && (
                  <div className="space-y-1.5">
                    <Label htmlFor={`block-url-${block.id}`}>Website URL</Label>
                    <Input
                      id={`block-url-${block.id}`}
                      type="url"
                      value={block.url ?? ''}
                      disabled={disabled}
                      onChange={(e) => updateBlock(block.id, { url: e.target.value })}
                      placeholder="https://example.org/private-resource"
                    />
                  </div>
                )}

                {block.type === 'email' && (
                  <div className="space-y-1.5">
                    <Label htmlFor={`block-email-${block.id}`}>Email address</Label>
                    <Input
                      id={`block-email-${block.id}`}
                      type="email"
                      value={block.email ?? ''}
                      disabled={disabled}
                      onChange={(e) => updateBlock(block.id, { email: e.target.value })}
                      placeholder="recipient@domain.org"
                    />
                  </div>
                )}

                {block.type === 'phone' && (
                  <div className="space-y-1.5">
                    <Label htmlFor={`block-phone-${block.id}`}>Phone number</Label>
                    <Input
                      id={`block-phone-${block.id}`}
                      type="tel"
                      value={block.phone ?? ''}
                      disabled={disabled}
                      onChange={(e) => updateBlock(block.id, { phone: e.target.value })}
                      placeholder="+41 44 555 0198"
                    />
                  </div>
                )}

                {block.type === 'contact' && block.contact && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor={`contact-name-${block.id}`}>Full name</Label>
                      <Input
                        id={`contact-name-${block.id}`}
                        value={block.contact.name}
                        disabled={disabled}
                        onChange={(e) =>
                          updateBlock(block.id, {
                            contact: { ...block.contact!, name: e.target.value },
                          })
                        }
                        placeholder="Elena Vance"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`contact-org-${block.id}`}>Organization</Label>
                      <Input
                        id={`contact-org-${block.id}`}
                        value={block.contact.organization}
                        disabled={disabled}
                        onChange={(e) =>
                          updateBlock(block.id, {
                            contact: { ...block.contact!, organization: e.target.value },
                          })
                        }
                        placeholder="Organization or division"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`contact-email-${block.id}`}>Email</Label>
                      <Input
                        id={`contact-email-${block.id}`}
                        type="email"
                        value={block.contact.email}
                        disabled={disabled}
                        onChange={(e) =>
                          updateBlock(block.id, {
                            contact: { ...block.contact!, email: e.target.value },
                          })
                        }
                        placeholder="contact@example.org"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`contact-phone-${block.id}`}>Phone</Label>
                      <Input
                        id={`contact-phone-${block.id}`}
                        type="tel"
                        value={block.contact.phone}
                        disabled={disabled}
                        onChange={(e) =>
                          updateBlock(block.id, {
                            contact: { ...block.contact!, phone: e.target.value },
                          })
                        }
                        placeholder="+41 44 555 0198"
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor={`contact-address-${block.id}`}>Address</Label>
                      <Input
                        id={`contact-address-${block.id}`}
                        value={block.contact.address}
                        disabled={disabled}
                        onChange={(e) =>
                          updateBlock(block.id, {
                            contact: { ...block.contact!, address: e.target.value },
                          })
                        }
                        placeholder="Street, city, country"
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor={`contact-notes-${block.id}`}>Notes</Label>
                      <Input
                        id={`contact-notes-${block.id}`}
                        value={block.contact.notes}
                        disabled={disabled}
                        onChange={(e) =>
                          updateBlock(block.id, {
                            contact: { ...block.contact!, notes: e.target.value },
                          })
                        }
                        placeholder="Preferred channel, verification key, etc."
                      />
                    </div>
                  </div>
                )}

                {block.type === 'file' && (
                  <div className="space-y-2">
                    <Label htmlFor={`block-file-${block.id}`}>
                      Attachment file (PDF, TXT, DOCX, ZIP, PNG, JPG)
                    </Label>
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[#252D33] bg-[#060809] p-3">
                      {block.attachment ? (
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-xs font-medium text-[#F3F5F4] truncate">
                            {block.attachment.filename}
                          </p>
                          <p className="font-mono text-[11px] text-[#89949B] tabular-nums">
                            {block.attachment.mimeType} · {formatBytes(block.attachment.size)}
                          </p>
                        </div>
                      ) : (
                        <p className="font-mono text-xs text-[#6E7B82]">No file selected yet</p>
                      )}

                      <label
                        htmlFor={`block-file-${block.id}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#252D33] bg-[#111519] px-3 text-xs font-medium text-[#F3F5F4] transition-colors hover:border-[#38D996] hover:text-[#38D996] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{block.attachment ? 'Replace file' : 'Choose file'}</span>
                        <input
                          id={`block-file-${block.id}`}
                          type="file"
                          accept=".pdf,.txt,.docx,.zip,.png,.jpg,.jpeg"
                          disabled={disabled}
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleAttachmentUpload(block.id, file);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
