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
pnpm create-super-admin --email anda@df18.co.id --name "Nama Anda"   # akun admin pertama
pnpm dev                      # web + admin + worker sekaligus
```

| Aplikasi | URL lokal (default) | Port (`.env`) |
|---|---|---|
| Situs publik | http://df18.localhost:3000 · http://csirt.df18.localhost:3000 | `PORT` |
| Admin | http://admin.df18.localhost:3001 | `ADMIN_PORT` |
| Worker | — (job terjadwal) | — |

Jika mengubah port, sesuaikan juga `WEB_URL`, `CSIRT_URL`, dan `ADMIN_URL`. Login admin pertama kali wajib
mengaktifkan verifikasi dua langkah (aplikasi authenticator).

`*.localhost` otomatis mengarah ke mesin lokal di Chrome/Edge/Firefox — tidak perlu mengubah file hosts.
Kosongkan `CSIRT_URL` untuk menyajikan CSIRT di `WEB_URL/csirt` (satu domain).

## Perintah

| Perintah | Fungsi |
|---|---|
| `pnpm dev` / `pnpm build` / `pnpm --filter @df18/web start` | Jalankan, build, dan serve situs |
| `pnpm lint` · `pnpm typecheck` · `pnpm test` | Lint, cek tipe, unit test (Vitest) |
| `pnpm --filter @df18/web e2e` | Test end-to-end (Playwright) terhadap server yang sedang berjalan |
| `pnpm db:migrate` · `pnpm db:seed [--force]` | Index database + migrasi data (idempoten) · konten awal |
| `pnpm job refresh-feeds` · `pnpm job drain-outbox` · `pnpm job close-resolved-tickets` · `pnpm job sla-check` | Ambil feed RSS · kirim ulang email yang tertunda · tutup tiket yang selesai > 7 hari · peringatan/pelanggaran SLA |
| `pnpm geoip:update` | Unduh/perbarui database negara DB-IP Lite untuk analitik (bulanan) |
| `pnpm revalidate <tag…>` | Hapus cache konten di server yang berjalan (mis. `pages settings`) |
| `pnpm create-super-admin --email … --name …` | Buat akun Super Admin (password ditanya, atau `SUPER_ADMIN_PASSWORD`) |

Job terjadwal dijalankan oleh `apps/worker` (publikasi terjadwal & antrean email tiap menit, refresh feed tiap 30
menit, pengecekan SLA tiap menit, penutupan otomatis tiket tiap jam; aman dijalankan di beberapa instance berkat lock di MongoDB). Di hosting serverless jalankan lewat
`POST /api/cron/<job>` dengan header `Authorization: Bearer $CRON_SECRET`.

## Deployment

Produksi berjalan di VM GCP yang sama dengan dutafirza.com (MongoDB di VM, media di Google Cloud Storage), dikirim oleh
GitHub Actions saat push ke `main`: build di runner → rsync → `ops/activate.sh` (migrate, restart, health check, rollback
otomatis). Panduan lengkap, isolasi dari dutafirza, dan operasional ada di [deploy/README.md](deploy/README.md).

- `pnpm build:tools` membundel CLI migrate/seed/create-super-admin/revalidate ke `dist/tools` untuk server (tanpa tsx/workspace).
- Di VM job terjadwal dijalankan timer systemd lewat `/api/cron/<job>`; `apps/worker` tetap tersedia untuk deployment Docker.
- MongoDB standalone (tanpa replica set) butuh `MONGODB_TRANSACTIONS=false`.
- Storage S3-compatible (GCS/R2/MinIO, yaitu `S3_ENDPOINT` diisi) hanya mengirim checksum yang wajib, karena GCS menolak header checksum default AWS SDK.

## Struktur

```
apps/web            Situs publik (Next.js 16): korporat + CSIRT (multi-host), ID/EN, halaman CMS berbasis blok
apps/admin          Dashboard admin (Bahasa Indonesia): CMS, media, pengaturan, inbox, pengguna, audit log
apps/worker         Job terjadwal (croner): publikasi terjadwal, outbox email, refresh feed
packages/auth       Better Auth untuk staf (2FA wajib, role & izin)
packages/content    Model konten, skema blok (zod), ekstensi rich text, data seed
packages/db         Koneksi MongoDB (Mongoose), model, repository DTO, CLI migrate/seed
packages/ui         Design system: token Tailwind v4, komponen, logo
packages/security   HMAC, captcha ALTCHA, fetch anti-SSRF, IP klien
packages/email      Template email (react-email), SMTP, outbox
packages/jobs       Refresh feed RSS, pengiriman outbox, publikasi terjadwal
packages/storage    Penyimpanan media: driver local / S3 (kontrak yang sama) + penyimpanan privat lampiran
packages/analytics  Analitik pengunjung first-party: ingest beacon, rollup harian, query dashboard
packages/ticketing  Ticketing: siklus status, tracking ID, tautan akses tamu, validasi lampiran, ClamAV, notifikasi
scripts/            with-env, revalidate, generate-brand, extract-legacy-assets, copy-vendor, build-tools, geoip-update
deploy/             runbook VM, unit systemd, generator nginx, script activate/backup/job, template env produksi
docs/               rfc2350-v1.1-changelog.md
```

## Catatan teknis

- **Env**: satu `.env` di root; script semua app memuatnya lewat `scripts/with-env.ts`. Variabel yang
  sudah ada di environment (container/CI) tidak ditimpa. `PORT` dan `ADMIN_PORT` menentukan port `dev` dan
  `start` situs publik dan admin (default 3000/3001).
- **CSP ketat berbasis nonce** per request di `apps/web/proxy.ts`; halaman dirender dinamis, data di-cache
  dengan tag (`apps/web/lib/data.ts`) dan diinvalidasi lewat `POST /api/internal/revalidate` (HMAC).
- **Multi-host**: proxy mendeteksi host CSIRT dan me-rewrite ke section `/csirt`; URL WordPress/HESK lama
  di-redirect 301 dalam satu langkah (`apps/web/lib/legacy-redirects.ts`), endpoint WordPress → 410.
- **Indexing**: `ALLOW_INDEXING=false` (default) membuat situs `noindex` dan menampilkan angka contoh;
  set `true` saat launch.
- **Admin**: login staf wajib 2FA (TOTP), tanpa pendaftaran publik — akun baru lewat menu Pengguna (undangan
  email) atau CLI `create-super-admin`. Role: Super Admin, Admin, Editor, Agent. Batasi akses dengan
  `ADMIN_IP_ALLOWLIST`; di belakang reverse proxy set `TRUST_PROXY_HOPS` agar IP di audit log benar.
- **Media**: `STORAGE_DRIVER=local` (folder `storage/media`, gunakan volume persisten) atau `s3`
  (S3/R2/MinIO). Upload divalidasi dari isi file (magic bytes), SVG disanitasi, metadata EXIF dibuang.
- **Support / ticketing** (`/support`, pengganti HESK): pelanggan bisa mendaftar (email wajib diverifikasi) atau
  mengirim tiket sebagai tamu (ALTCHA + rate limit). Tamu membuka tiket lewat tautan bertanda tangan di email
  (`CUSTOMER_AUTH_SECRET`), atau lewat "Lacak tiket" (ID pelacakan + email). Staf mengelola tiket di Admin → Support;
  agent hanya melihat kategori tempat ia ditugaskan, catatan internal tidak pernah terlihat pelanggan. Lampiran
  disimpan di penyimpanan privat (`PRIVATE_DIR` atau `S3_PRIVATE_BUCKET`) dan hanya bisa diunduh lewat route yang
  mengecek akses; pemindaian virus opsional via clamd (`CLAMAV_HOST`).
- **DF18-CSIRT & SLA**: laporan insiden diisi lewat formulir di `csirt…/report-incident` (RFC 2350 §6: identitas,
  tipe laporan, waktu + zona waktu, tipe insiden, dampak, aset, tindakan, TLP, bukti termasuk file PGP) dan masuk
  sebagai tiket di kategori terbatas "Laporan Insiden Siber"; sirt@ ikut menerima notifikasi. Setiap tiket punya dua
  jam SLA (respons pertama dan penyelesaian) yang mengikuti jam kerja Senin–Jumat 08.00–17.00 WIB di luar hari libur
  (24/7 untuk kategori 24/7 dan prioritas Kritis), berhenti saat menunggu pelanggan, memberi peringatan di 75 % dan
  eskalasi saat terlewati. Target, jam kerja, hari libur, dan penerima eskalasi diatur di Admin → Pengaturan SLA;
  laporan operasional + ekspor CSV di Admin → Laporan.
- **Analitik pengunjung** (first-party, tanpa cookie/penyimpanan di browser): beacon `public/js/m.js` (~1 KB)
  mengirim pageview (termasuk navigasi client-side), waktu aktif, klik keluar, dan event kustom
  (`data-analytics="nama"` atau `window.df18a('nama', props)`) ke `POST /api/m`. IP hanya dipakai sesaat untuk
  hash pengunjung harian (salt acak per hari, dihapus 48 jam), negara (DB-IP Lite / header CDN), dan pengecualian
  IP staf — tidak pernah disimpan. Event mentah di koleksi time-series dengan retensi (default 90 hari); dashboard
  membaca rollup harian (`pnpm job analytics-rollup`, worker tiap 5 menit).
- **Notifikasi formulir kontak**: alamat penerima diatur di Admin → Pengaturan Situs → Notifikasi
  (`INQUIRY_NOTIFY_TO` hanya cadangan).
- Halaman `/styleguide` hanya aktif di development (atau dengan `ENABLE_STYLEGUIDE=1`).
