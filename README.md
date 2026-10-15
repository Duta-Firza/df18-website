# DF18 — df18.co.id

Platform website PT Duta Firza Mulia (DF18): situs korporat + DF18-CSIRT dalam satu aplikasi,
dengan dashboard admin (CMS, ticketing, analytics) yang dibangun bertahap.

## Prasyarat

- Node.js 24 (`.nvmrc`)
- pnpm 10 (`corepack enable`)
- Docker (untuk MongoDB & Mailpit, dipakai mulai Phase 2)

## Menjalankan

```bash
pnpm install
pnpm dev            # http://df18.localhost:3000  (EN: /en)
```

Build production:

```bash
pnpm build
pnpm --filter @df18/web start
```

Layanan pendukung (mulai Phase 2):

```bash
cp .env.example .env
docker compose -f docker/compose.dev.yml up -d   # MongoDB :27017, Mailpit UI :8025
```

Perintah lain: `pnpm lint`, `pnpm typecheck`, `pnpm format`.

## Struktur

```
apps/web            Situs publik (Next.js 16, App Router, next-intl ID/EN)
packages/ui         Design system: token Tailwind v4, komponen, logo
packages/content    Model konten + fixture copy (diganti MongoDB di Phase 2)
packages/config     tsconfig & ESLint bersama
scripts/            generate-brand.ts (SVG logo), extract-legacy-assets.ts (aset dari old-web/)
docker/             compose.dev.yml
```

Catatan teknis:

- **CSP ketat berbasis nonce** dibuat per request di `apps/web/proxy.ts`; semua halaman dirender
  dinamis (Cache Components sengaja tidak diaktifkan agar nonce dan status 404 bekerja benar).
- Bahasa Indonesia tanpa prefix (`/`), English di `/en`; `/id/...` di-redirect 301.
- Logo SVG dibuat ulang dari `logo/DF18.png`: `node scripts/generate-brand.ts`.
- Halaman `/styleguide` hanya aktif di development (atau dengan `ENABLE_STYLEGUIDE=1`).
