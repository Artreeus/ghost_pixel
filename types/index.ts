export type ContentBlockType =
  | 'text'
  | 'note'
  | 'url'
  | 'email'
  | 'phone'
  | 'contact'
  | 'file';

export interface ContactData {
  name: string;
  email: string;
  phone: string;
  organization: string;
  address: string;
  notes: string;
}

export interface FileAttachmentData {
  filename: string;
  mimeType: string;
  size: number;
  data: Uint8Array;
}

export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  title: string;
  description: string;
  text?: string;
  url?: string;
  email?: string;
  phone?: string;
  contact?: ContactData;
  attachment?: FileAttachmentData;
}

export interface DecodedPayload {
  version: number;
  createdAt: string;
  blocks: ContentBlock[];
}

export interface ImageMetadata {
  filename: string;
  format: string;
  mimeType: string;
  fileSize: number;
  width: number;
  height: number;
  pixelCount: number;
  availableRgbChannels: number;
  availableBits: number;
  totalRawBytes: number;
  usablePayloadBytes: number;
}

export interface LoadedCarrierImage {
  file: File;
  previewUrl: string;
  metadata: ImageMetadata;
  imageData: ImageData;
}

export interface CapacityReport {
  totalRawBytes: number;
  headerOverheadBytes: number;
  authTagOverheadBytes: number;
  maxPlaintextBytes: number;
  currentPayloadBytes: number;
  remainingBytes: number;
  utilizationPercent: number;
  fits: boolean;
}

export type EncodingStage =
  | 'idle'
  | 'analyzing'
  | 'checking_capacity'
  | 'preparing_content'
  | 'encrypting'
  | 'embedding'
  | 'generating_png'
  | 'complete'
  | 'error';

export interface EncodingProgressState {
  stage: EncodingStage;
  percent: number;
  message: string;
  error?: string;
}

export interface EncodedResult {
  blob: Blob;
  previewUrl: string;
  filename: string;
  fileSize: number;
  width: number;
  height: number;
  payloadBytes: number;
  ciphertextBytes: number;
  blockCount: number;
}

export type DecodingStatus =
  | 'idle'
  | 'scanning'
  | 'analyzing'
  | 'no_payload'
  | 'payload_detected'
  | 'password_required'
  | 'decrypting'
  | 'recovered'
  | 'incorrect_password'
  | 'corrupted';

export interface ContainerHeader {
  magic: string;
  version: number;
  encryptionAlgorithmId: number;
  kdfId: number;
  flags: number;
  iterations: number;
  salt: Uint8Array;
  iv: Uint8Array;
  ciphertextLength: number;
  headerCrc: number;
}

export interface ScanResult {
  status: 'detected' | 'no_payload' | 'corrupted';
  header?: ContainerHeader;
  ciphertext?: Uint8Array;
  reason?: string;
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Very weak' | 'Weak' | 'Fair' | 'Strong' | 'Very strong';
  entropyBits: number;
  feedback: string;
}
