# DF18 — df18.co.id

Platform website PT Duta Firza Mulia (DF18): situs korporat + DF18-CSIRT (csirt.df18.co.id) dalam satu
aplikasi, dengan dashboard admin (CMS, ticketing, analytics) yang dibangun bertahap.

## Prasyarat

- Node.js 24 (`.nvmrc`), pnpm 10 (`corepack enable`)
- MongoDB (Atlas atau lokal via Docker — `docker/compose.dev.yml`)

## Setup pertama kali

```bash
pnpm install
cp .env.example .env          # isi MONGODB_URI, MONGODB_DB_NAME, dan secret (openssl rand -hex 32)
pnpm db:migrate               # buat collection + index
pnpm db:seed                  # isi konten awal (tidak menimpa data yang sudah ada; --force untuk menimpa)
pnpm job refresh-feeds        # ambil feed threat-intel pertama kali
pnpm dev                      # http://df18.localhost:3000  ·  http://csirt.df18.localhost:3000
```

`*.localhost` otomatis mengarah ke mesin lokal di Chrome/Edge/Firefox — tidak perlu mengubah file hosts.
Kosongkan `CSIRT_URL` untuk menyajikan CSIRT di `WEB_URL/csirt` (satu domain).

## Perintah

| Perintah | Fungsi |
|---|---|
| `pnpm dev` / `pnpm build` / `pnpm --filter @df18/web start` | Jalankan, build, dan serve situs |
| `pnpm lint` · `pnpm typecheck` · `pnpm test` | Lint, cek tipe, unit test (Vitest) |
| `pnpm --filter @df18/web e2e` | Test end-to-end (Playwright) terhadap server yang sedang berjalan |
| `pnpm db:migrate` · `pnpm db:seed [--force]` | Index database · konten awal |
| `pnpm job refresh-feeds` · `pnpm job drain-outbox` | Ambil feed RSS · kirim ulang email yang tertunda |
| `pnpm revalidate <tag…>` | Hapus cache konten di server yang berjalan (mis. `pages settings`) |

Job terjadwal (refresh feed tiap ±30 menit, outbox tiap menit) dijalankan oleh worker di Phase 3; di hosting
serverless lewat `POST /api/cron/<job>` dengan header `Authorization: Bearer $CRON_SECRET`.

## Struktur

```
apps/web            Situs publik (Next.js 16): korporat + CSIRT (multi-host), ID/EN, halaman CMS berbasis blok
packages/content    Model konten, skema blok (zod), ekstensi rich text, data seed
packages/db         Koneksi MongoDB (Mongoose), model, repository DTO, CLI migrate/seed
packages/ui         Design system: token Tailwind v4, komponen, logo
packages/security   HMAC, captcha ALTCHA, fetch anti-SSRF, IP klien
packages/email      Template email (react-email), SMTP, outbox
packages/jobs       Refresh feed RSS, pengiriman outbox
scripts/            with-env, revalidate, generate-brand, extract-legacy-assets, copy-vendor
docs/               rfc2350-v1.1-changelog.md
```

## Catatan teknis

- **Env**: satu `.env` di root; script `apps/web` memuatnya lewat `scripts/with-env.ts`. Variabel yang
  sudah ada di environment (container/CI) tidak ditimpa. `PORT` di `.env` tidak dipakai — port diatur di script.
- **CSP ketat berbasis nonce** per request di `apps/web/proxy.ts`; halaman dirender dinamis, data di-cache
  dengan tag (`apps/web/lib/data.ts`) dan diinvalidasi lewat `POST /api/internal/revalidate` (HMAC).
- **Multi-host**: proxy mendeteksi host CSIRT dan me-rewrite ke section `/csirt`; URL WordPress/HESK lama
  di-redirect 301 dalam satu langkah (`apps/web/lib/legacy-redirects.ts`), endpoint WordPress → 410.
- **Indexing**: `ALLOW_INDEXING=false` (default) membuat situs `noindex` dan menampilkan angka contoh;
  set `true` saat launch.
- Halaman `/styleguide` hanya aktif di development (atau dengan `ENABLE_STYLEGUIDE=1`).
