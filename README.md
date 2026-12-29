# GhostPixel

**Private Image Steganography & Encryption Studio**

> Hide encrypted messages, links, notes, contacts, and files inside ordinary images. Share privately. Reveal only to those who know how.

Every operation runs **100% client-side** in the browser using native Web Crypto API, HTML Canvas, and File APIs. No image, passphrase, or secret payload ever leaves your device.

---

## Links & URLs

| Environment | URL |
| --- | --- |
| **Production (Live)** | https://ghost-pixel-henna.vercel.app |
| **Latest Deployment** | https://ghost-pixel-lq108cljk-hasans-projects-b7ab168c.vercel.app |
| **Local Development** | http://localhost:3000 |
| **GitHub Repository** | https://github.com/Artreeus/ghost_pixel |
| **Vercel Dashboard** | https://vercel.com/hasans-projects-b7ab168c/ghost-pixel |

---

## Routes

| Route | Local Dev | Production | Description |
| --- | --- | --- | --- |
| `/` | http://localhost:3000 | https://ghost-pixel-henna.vercel.app | Landing page with interactive steganography demo |
| `/encode` | http://localhost:3000/encode | https://ghost-pixel-henna.vercel.app/encode | Carrier upload, capacity meter, payload editor, encryption, PNG export |
| `/decode` | http://localhost:3000/decode | https://ghost-pixel-henna.vercel.app/decode | Payload scanner, passphrase prompt, content viewer & exporter |
| `/studio` | http://localhost:3000/studio | https://ghost-pixel-henna.vercel.app/studio | Unified encode/decode workspace |
| `/about` | http://localhost:3000/about | https://ghost-pixel-henna.vercel.app/about | Container v1 wire specification, sharing rules, and threat model |

---

## Features

- **Zero-Server Privacy** — Encoding, encryption, scanning, and decryption execute strictly in browser memory. No API keys or backend services required.
- **Structured Multi-Block Payloads** — Pack one or more content blocks into a single compact binary buffer (`GPPL` v1) without base64 inflation:
  - Plain `text` & `note`
  - `url`, `email`, and `phone`
  - Structured `contact` cards (name, email, phone, organization, address, notes)
  - Binary `file` attachments (preserving filename, MIME type, and raw bytes)
- **Authenticated Encryption** — `AES-256-GCM` with a 128-bit auth tag, fresh 16-byte CSPRNG salt, and fresh 12-byte random IV per encode.
- **Strong Key Derivation** — `PBKDF2-SHA256` with **310,000** minimum iterations (bounded up to 5,000,000), plus built-in CSPRNG password generator and entropy meter.
- **RGB LSB Embedding** — Writes container bits into the least significant bits of sequential R, G, and B channels. Alpha transparency is left untouched, and outputs are exported strictly as lossless **PNG**.
- **Real-Time Capacity Inspection** — Computes exact usable capacity from image dimensions and tracks utilization before encoding.
- **Header Integrity Checking** — Verifies magic bytes (`GHOSTPIX`), version, algorithm IDs, iteration bounds, payload bounds, and a `CRC-16/CCITT` header checksum.

---

## Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router) & [React 19](https://react.dev/)
- **Language:** [TypeScript 5](https://www.typescriptlang.org/) (strict mode)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/), `class-variance-authority`, `clsx`, `tailwind-merge`
- **UI & Motion:** Radix UI primitives, Lucide icons, [Motion](https://motion.dev/), Sonner toasts
- **Validation:** [Zod v4](https://zod.dev/) & React Hook Form resolvers
- **Cryptography & Imaging:** Native Web Crypto API (`crypto.subtle`), HTML Canvas API, File API
- **Testing:** [Vitest](https://vitest.dev/)
- **Hosting:** [Vercel](https://vercel.com/) (auto-deployed from `main`)

---

## Local Development

### Prerequisites

- **Node.js** 20+ (or **Bun** 1.4+, matching `bun.lock`)

### Setup

```bash
# 1. Clone the repository
git clone https://github.com/Artreeus/ghost_pixel.git
cd ghost_pixel

# 2. Install dependencies (pick one)
bun install
# or
npm install

# 3. Start the development server
bun run dev
# or
npm run dev
```

Open **http://localhost:3000** in your browser.

> **Environment variables:** None are required to run GhostPixel locally or in production — all encryption and steganography run client-side. `.env.example` is kept only as a template from the original project scaffold.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` / `bun run dev` | Start Next.js dev server at `http://localhost:3000` |
| `npm run build` / `bun run build` | Build production bundle |
| `npm run start` / `bun run start` | Serve the production build locally |
| `npm run lint` / `bun run lint` | Run ESLint across the project |
| `npm run clean` / `bun run clean` | Clean Next.js build cache |
| `npx vitest run` | Run unit & end-to-end tests in `lib/__tests__/` |

---

## Binary Container Format (v1)

All multi-byte integers are **Big-Endian**.

| Byte Offset | Size | Field | Encoding / Value |
| --- | --- | --- | --- |
| `0 – 7` | 8 bytes | Magic signature | ASCII `"GHOSTPIX"` (`0x47484F5354504958`) |
| `8` | 1 byte | Container version | `uint8 = 1` |
| `9` | 1 byte | Encryption algorithm | `uint8 = 1` (`AES-256-GCM`) |
| `10` | 1 byte | Key derivation function | `uint8 = 1` (`PBKDF2-SHA256`) |
| `11` | 1 byte | Flags | `uint8 = 0` (reserved) |
| `12 – 15` | 4 bytes | PBKDF2 iterations | `uint32 BE` (`310,000 – 5,000,000`) |
| `16 – 31` | 16 bytes | Salt | CSPRNG random salt per encode |
| `32 – 43` | 12 bytes | IV / Nonce | CSPRNG random 96-bit GCM nonce |
| `44 – 47` | 4 bytes | Ciphertext length | `uint32 BE` (includes 16-byte GCM auth tag) |
| `48 – 49` | 2 bytes | Header checksum | `CRC-16/CCITT` over bytes `0 – 47` |
| `50 – N` | Variable | Ciphertext + Tag | `AES-256-GCM` encrypted payload |

**Usable capacity formula:**

```text
usableBytes = floor((width * height * 3) / 8) - 66
```

(50-byte container header + 16-byte AES-GCM authentication tag = 66 bytes overhead.)

---

## Project Structure

```text
├── app/                      # Next.js App Router pages & layout
│   ├── about/page.tsx        # Technical specification & threat model
│   ├── decode/page.tsx       # Decoder route
│   ├── encode/page.tsx       # Encoder route
│   ├── studio/page.tsx       # Unified encode/decode studio
│   ├── globals.css           # Tailwind v4 & design tokens
│   ├── layout.tsx            # Root layout, fonts, metadata, toast provider
│   ├── page.tsx              # Landing page
│   └── template.tsx          # Route transition wrapper
├── components/
│   ├── decoder/              # Uploader, scanner, password prompt, content viewer
│   ├── encoder/              # Uploader, inspector, capacity meter, editor, progress
│   ├── landing/              # Interactive StegoDemoVisual
│   ├── layout/               # Navbar, Sidebar, Footer
│   ├── shared/               # Dropzone, preview, privacy badge, motion primitives
│   ├── studio/               # Unified StudioWorkspace
│   └── ui/                   # Radix/shadcn UI primitives
├── hooks/                    # Responsive hooks (use-mobile)
├── lib/
│   ├── crypto/               # PBKDF2 key derivation & AES-256-GCM encryption
│   ├── image/                # Canvas pixel I/O & carrier analysis
│   ├── payload/              # Binary serialization & validation
│   ├── steganography/        # Bit utils, capacity, container format, encoder/decoder
│   ├── utils/                # File utilities & validation helpers
│   └── __tests__/            # Vitest suite
├── public/images/            # Sample carrier images
└── types/                    # Shared TypeScript definitions
```

---

## Deployment

The repository is connected to Vercel project **`ghost-pixel`**. Pushing to `main` triggers an automatic production deployment to **https://ghost-pixel-henna.vercel.app**.

To deploy manually via Vercel CLI:

```bash
vercel --prod
```

---

## Payload Preservation & Security Notes

- **Share as an original PNG file** — converting to JPEG/lossy WebP, resizing, cropping, filtering, screenshotting, or sending via compressed chat apps destroys the LSB payload.
- **Share passphrases out-of-band** — secrecy relies on `AES-256-GCM` and passphrase entropy; LSB steganography hides data from casual inspection, not dedicated statistical steganalysis.
- **Untrusted decoded output** — recovered text and URLs are treated strictly as data and are never executed as HTML or scripts.
