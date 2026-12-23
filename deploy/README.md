# Deployment — DF18 (VM GCP bersama dutafirza.com)

df18 berjalan di VM **`dutafirza-prod`** (project `duta-firza-indonesia`, zona `asia-southeast2-a`, IP statis
`34.101.143.167`) yang juga menjalankan **dutafirza.com**. Aturan utamanya: **tidak ada langkah yang boleh menghentikan
atau mengubah dutafirza**. Semua milik df18 punya nama sendiri, dan setiap langkah yang mengubah VM diakhiri `install.sh guard`.

## Arsitektur

```
GitHub Duta-Firza/df18-website ── push main ──▶ Actions: lint/typecheck/test → build (Linux x64) → rakit release
        └─ rsync ──▶ /opt/df18/releases/<sha>/{web,admin,tools,ops} ──▶ ops/activate.sh
                      (migrate → symlink current → restart → health check → rollback otomatis bila gagal)

nginx :443 ─┬─ df18.co.id, csirt.df18.co.id ──▶ df18-web   :3100 (node web/apps/web/server.js)
            └─ admin.df18.co.id              ──▶ df18-admin :3101 (node admin/apps/admin/server.js)
timer df18-job-*  ──▶ ops/run-job.sh <job> ──▶ POST 127.0.0.1:3100/api/cron/<job>  (pengganti apps/worker)
MongoDB 127.0.0.1:27017 (mongod bersama, DB df18, user df18-app) · media & lampiran ──▶ GCS
```

- **VM tidak pernah build** (RAM 2 GB, dipakai bersama dutafirza). Build dilakukan runner GitHub.
- `apps/worker` tidak dipakai di VM. Job yang sama dijalankan timer systemd lewat `/api/cron/<job>`, sehingga tidak ada proses Node ketiga.
- mongod di VM **standalone** (bukan replica set), jadi `.env` VM memakai `MONGODB_TRANSACTIONS=false` (Better Auth tanpa transaksi).

### Isolasi dari dutafirza

| Milik dutafirza (tidak disentuh)                                                        | Milik df18                                                                                                                          |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `dutafirza.service`, user `deploy`, `/opt/dutafirza`, `/etc/sudoers.d/dutafirza-deploy` | `df18-web`, `df18-admin`, `df18-job@`, `df18-geoip`, `df18-backup` di `df18.slice`; user `df18`; `/opt/df18`; `/etc/sudoers.d/df18` |
| site nginx `dutafirza` (default server)                                                 | site nginx `zz-df18`, dimuat **setelah** dutafirza agar dutafirza tetap default server                                              |
| port 3000, DB `dutafirza`, `/etc/mongod.conf`                                           | port 3100/3101, DB `df18` (user `df18-app` hanya punya akses ke `df18`)                                                             |
| bucket `duta-firza-media`                                                               | bucket `df18-co-id-media` / `-private` / `-backups`, service account `df18-storage`                                                 |

**Batas sumber daya**: `df18.slice` membatasi seluruh df18 maksimal 850 MB RAM dan 300 MB swap, dengan bobot CPU/IO setengah
service lain. Service df18 punya `OOMScoreAdjust=500`, jadi kalau memori habis yang dimatikan df18, bukan dutafirza atau mongod.
App df18 listen di `0.0.0.0:3100/3101` (dengan `HOSTNAME=127.0.0.1`, Next 16 standalone salah memperlakukan rewrite
locale `/` → `/id` sebagai proxy eksternal dan menghasilkan 500). Port itu ditutup dari internet oleh firewall GCP, dan unit systemd
memblokir rentang privat/VPC (`IPAddressDeny`), sehingga praktis hanya loopback (nginx, timer) yang bisa mencapainya.
Config nginx df18 meniru opsi `listen` dutafirza (tanpa `http2`, tanpa `ipv6only`), karena opsi itu berlaku per socket dan bisa mengubah atau merusak site dutafirza.

## Label perintah

| Label         | Dijalankan di                                                                                            |
| ------------- | -------------------------------------------------------------------------------------------------------- |
| 🖥️ **DEV**    | Mac, di root repo df18                                                                                   |
| ☁️ **GCLOUD** | Mac dengan `gcloud` (akun yang punya akses project `duta-firza-indonesia`)                               |
| 🔒 **VM**     | Di dalam VM: `gcloud compute ssh dutafirza-prod --zone=asia-southeast2-a --project=duta-firza-indonesia` |
| 🌐 **WEB**    | Browser: GitHub, panel DNS cPanel, Resend                                                                |

Variabel shell yang dipakai di bawah (☁️/🖥️):

```bash
P=duta-firza-indonesia; Z=asia-southeast2-a; VM=dutafirza-prod
SA=df18-storage@$P.iam.gserviceaccount.com
```

---

## P1. Snapshot pengaman (sekali, sebelum mulai)

☁️ Snapshot disk saat VM berjalan tidak mengganggu dutafirza:

```bash
D=$(date +%Y%m%d)
gcloud compute disks snapshot dutafirza-prod dutafirza-mongo --project=$P --zone=$Z \
  --snapshot-names=pre-df18-boot-$D,pre-df18-mongo-$D
```

## P2. Perbesar partisi root (online, tanpa reboot)

Disk boot sudah 20 GB di GCP, tapi partisi `/dev/sda1` masih ±10 GB. 🔒:

```bash
sudo apt-get install -y cloud-guest-utils
sudo growpart /dev/sda 1
sudo resize2fs /dev/sda1
df -h /                                   # ± 20G
```

## P3. Google Cloud Storage

☁️ Tiga bucket baru + service account yang **hanya** punya akses ke bucket df18:

```bash
gcloud iam service-accounts create df18-storage --project=$P --display-name="DF18 storage (HMAC)"

gcloud storage buckets create gs://df18-co-id-media gs://df18-co-id-private gs://df18-co-id-backups \
  --project=$P --location=asia-southeast2 --uniform-bucket-level-access
gcloud storage buckets update gs://df18-co-id-private gs://df18-co-id-backups --public-access-prevention
gcloud storage buckets add-iam-policy-binding gs://df18-co-id-media --member=allUsers --role=roles/storage.objectViewer
for b in df18-co-id-media df18-co-id-private df18-co-id-backups; do
  gcloud storage buckets add-iam-policy-binding gs://$b --member=serviceAccount:$SA --role=roles/storage.objectAdmin
done
# Backup lebih dari 30 hari dihapus otomatis.
printf '{"rule":[{"action":{"type":"Delete"},"condition":{"age":30}}]}' > /tmp/df18-lifecycle.json
gcloud storage buckets update gs://df18-co-id-backups --lifecycle-file=/tmp/df18-lifecycle.json && rm /tmp/df18-lifecycle.json
```

HMAC key (S3 interop) dibuat di P5, langsung dikirim ke `.env` VM tanpa ditampilkan.

## P4. Kirim `deploy/` ke VM, lalu buat user, folder, unit systemd, dan sudoers

🖥️ Keypair khusus CI (bukan key pribadi):

```bash
ssh-keygen -t ed25519 -f ~/.ssh/df18_deploy -C "df18-ci-deploy" -N ""
gcloud compute scp --recurse --zone=$Z --project=$P deploy ~/.ssh/df18_deploy.pub $VM:/tmp/
```

🔒:

```bash
sudo bash /tmp/deploy/vm/install.sh system --ssh-key /tmp/df18_deploy.pub
```

Unit `df18-web`/`df18-admin` di-enable tapi belum dijalankan (belum ada release).

## P5. File env runtime `/opt/df18/shared/.env`

🔒 Secret di-generate di VM (tidak pernah keluar dari VM):

```bash
sudo bash /tmp/deploy/vm/init-env.sh
```

☁️ HMAC key untuk `df18-storage`, langsung disalurkan ke `.env` VM:

```bash
umask 077; H=$(mktemp)
gcloud storage hmac create $SA --project=$P --format='value(metadata.accessId,secret)' > "$H"
cut -f1 "$H" | gcloud compute ssh $VM --zone=$Z --project=$P --command='sudo bash /tmp/deploy/vm/set-env.sh S3_ACCESS_KEY_ID'
cut -f2 "$H" | gcloud compute ssh $VM --zone=$Z --project=$P --command='sudo bash /tmp/deploy/vm/set-env.sh S3_SECRET_ACCESS_KEY'
rm -f "$H"
```

Mengubah satu nilai kapan saja (🔒), lalu restart df18:

```bash
read -rs V && printf '%s' "$V" | sudo bash /opt/df18/current/ops/set-env.sh SMTP_URL; unset V
sudo systemctl restart df18-web df18-admin
```

## P6. User MongoDB `df18-app`

🔒 Dijalankan oleh pemegang password admin MongoDB. Tidak ada restart mongod, dan DB dutafirza tidak tersentuh:

```bash
sudo bash /tmp/deploy/vm/create-mongo-user.sh           # admin user default "dutafirza-admin"; password diminta
```

Output terakhir harus `login check as df18-app: ok`.

## P7. nginx (sebelum DNS dipindah)

Tidak ada staging: df18 langsung dipasang dengan domain produksi. Selama A record `df18.co.id` masih mengarah ke hosting
lama, site ini belum menerima trafik publik, jadi aman dipasang lebih dulu. 🔒 Site bootstrap (HTTP + ACME), divalidasi
`nginx -t` (bila gagal, file lama dikembalikan dan nginx tidak di-reload):

```bash
O="--web df18.co.id --csirt csirt.df18.co.id --admin admin.df18.co.id --www www.df18.co.id --www-csirt www.csirt.df18.co.id"
sudo bash /tmp/deploy/vm/install.sh nginx $O
```

`www` dan `www.csirt` hanya me-redirect ke `df18.co.id` dan `csirt.df18.co.id`. Sertifikat diambil sebelum DNS pindah lewat
validasi DNS (lihat **Go-live**, langkah 6).

## P8. Repo GitHub, secrets, variables

🌐/🖥️ Repo privat `Duta-Firza/df18-website`. **Settings → Secrets and variables → Actions**:

| Secret            | Isi                                                                             |
| ----------------- | ------------------------------------------------------------------------------- |
| `SSH_PRIVATE_KEY` | isi `~/.ssh/df18_deploy` (`gh secret set SSH_PRIVATE_KEY < ~/.ssh/df18_deploy`) |
| `SSH_HOST`        | `34.101.143.167`                                                                |
| `SSH_USER`        | `df18`                                                                          |
| `SSH_KNOWN_HOSTS` | `ssh-keyscan -t ed25519,ecdsa,rsa 34.101.143.167`                               |

| Variable (build-time) | Nilai                                             |
| --------------------- | ------------------------------------------------- |
| `WEB_URL`             | `https://df18.co.id`                              |
| `CSIRT_URL`           | `https://csirt.df18.co.id`                        |
| `ADMIN_URL`           | `https://admin.df18.co.id`                        |
| `S3_PUBLIC_URL`       | `https://storage.googleapis.com/df18-co-id-media` |

Secret runtime (Mongo, auth, SMTP, HMAC) **tidak** disimpan di GitHub, hanya di `/opt/df18/shared/.env`.

## P9. Deploy pertama

1. 🌐 push ke `main` (atau Actions → **Deploy Production** → _Run workflow_). `activate.sh` menjalankan migrate (membuat koleksi
   & index) lalu `seed.mjs --if-empty`: konten awal hanya diisi saat database belum punya site settings, jadi deploy berikutnya
   tidak pernah memunculkan lagi konten yang dihapus di CMS.
2. 🔒 Feed dan GeoIP pertama kali:

   ```bash
   sudo -u df18 /opt/df18/current/ops/run-job.sh refresh-feeds
   sudo systemctl start df18-geoip.service
   ```

3. 🔒 Super Admin. Password diketik sendiri dan tidak tampil:

   ```bash
   sudo -u df18 node --env-file=/opt/df18/shared/.env /opt/df18/current/tools/create-super-admin.mjs \
     --email admin@df18.co.id --name "Nama Anda"
   ```

4. 🔒 Jalankan timer job/geoip/backup: `sudo bash /opt/df18/current/ops/install.sh timers`.
5. 🔒 Cek lewat nginx di VM sendiri, sebelum DNS pindah (publik masih melihat situs lama):

   ```bash
   for h in df18.co.id csirt.df18.co.id admin.df18.co.id; do
     curl -s -o /dev/null -w "$h %{http_code}\n" --resolve $h:80:127.0.0.1 http://$h/
   done
   systemd-cgtop -m -1 | head; free -m
   ```

## Go-live (pindah domain)

Prasyarat (bisa dikerjakan jauh sebelum hari H):

1. **Email aplikasi (Resend)**: 🌐 buat **akun Resend baru** khusus DF18. Akun Resend yang dipakai prototipe `acms` tidak bisa
   diakses lagi. Daftarkan dengan mailbox bersama milik perusahaan (bukan email pribadi), lalu undang minimal satu anggota tim
   lain (**Settings → Team**), agar akses tidak hilang saat ada yang keluar. Tambah domain `notify.df18.co.id` (region Tokyo,
   `ap-northeast-1`). Masukkan record dari Resend ke cPanel: DKIM `resend._domainkey.notify`, MX + SPF `send.notify`. Semuanya di
   bawah `notify`, jadi SPF/MX email kantor tidak berubah. Buat API key dengan **Sending access** hanya untuk domain itu.
   🔒 Kunci diketik sendiri dan tidak tampil:

   ```bash
   read -rs K && printf 'smtps://resend:%s@smtp.resend.com:465' "$K" | sudo bash /opt/df18/current/ops/set-env.sh SMTP_URL; unset K
   sudo systemctl restart df18-web df18-admin
   ```

   Tanpa `SMTP_URL`, email (verifikasi akun, notifikasi tiket/insiden) tertahan di antrean dan ditandai gagal setelah ±4 jam.

2. **HSTS**: produksi mengirim `Strict-Transport-Security: max-age=63072000` **tanpa** `includeSubDomains`/`preload`, karena
   subdomain lain berada di server lain dan sebagian tanpa HTTPS valid (`acms` hanya HTTP; `www.tms`, `whm` dan subdomain dua
   tingkat seperti `webmail.csirt` tidak tercakup wildcard). Jangan menambahkannya selama kondisi itu masih ada.
3. **Email tetap di server lama** (email di-host cPanel `115.178.135.138`). Tanpa MX yang benar, email mengikuti A record
   `df18.co.id`/`csirt.df18.co.id` dan ikut pindah ke VM (yang tidak menerima email). Di cPanel Zone Editor sebelum hari H:
   - `mail.df18.co.id` = **A** `115.178.135.138` (bukan CNAME ke apex);
   - MX dengan **nama** `df18.co.id.` dan **tujuan** `mail.df18.co.id`, prioritas 0;
   - MX dengan **nama** `csirt.df18.co.id.` dan **tujuan** `mail.df18.co.id`, prioritas 0 (alamat `sirt@csirt.df18.co.id` di situs);
   - opsional: target SRV `_caldav(s)`/`_carddav(s)` yang menunjuk `df18.co.id` diganti `mail.df18.co.id`.

   Cek: `dig +short MX df18.co.id` dan `dig +short MX csirt.df18.co.id` → `0 mail.df18.co.id.`
   Subdomain lain (`tms`, `acms`, `staging-siberguard`, dll.) tidak terpengaruh cutover dan tidak perlu diubah.

4. **Kedua name server harus sinkron**: `dig +short SOA df18.co.id @ns3.dnet.net.id` dan `@ns7.dnet.net.id` harus punya serial
   yang sama. ns3 bisa tertinggal ±1 jam setelah perubahan di cPanel. Selama berbeda, Let's Encrypt gagal memvalidasi dan
   pengunjung terbelah antara server lama dan VM.
5. Sehari sebelumnya: 🌐 turunkan TTL record `@`, `csirt`, `www.csirt`, `admin` ke 300.
6. **Sertifikat sebelum A record pindah** (validasi DNS, jadi tidak ada jeda HTTPS tidak valid saat cutover). 🔒

   ```bash
   H="df18.co.id www.df18.co.id csirt.df18.co.id www.csirt.df18.co.id admin.df18.co.id"
   sudo bash /opt/df18/current/ops/install.sh cert-dns df18.co.id $H
   ```

   Perintah ini mencetak 5 pasang nama dan nilai. 🌐 Tambahkan sebagai record **TXT** di cPanel (TTL 300), sebagai record baru;
   TXT `_acme-challenge` lama boleh tetap ada. Certbot menunggu di background sampai **kedua** name server menyajikan semuanya
   (`cat /run/df18-acme-dns/status`), lalu Let's Encrypt memvalidasi (`journalctl -u df18-cert-dns -f` sampai _Successfully
   received certificate_). Sertifikat disimpan di folder certbot terpisah (`/etc/df18-acme-dns`), jadi penantian ini tidak
   mengunci certbot milik dutafirza.com. Certbot menunggu sampai 3 hari. Untuk berhenti lebih awal,
   `sudo systemctl stop df18-cert-dns` (otorisasi tetap _pending_ di Let's Encrypt selama 7 hari). Jangan biarkan habis waktu:
   certbot lalu tetap meminta validasi yang pasti gagal, dan nilai TXT berikutnya berubah. Lalu pasang
   nginx HTTPS dan cek dari VM:

   ```bash
   O="--web df18.co.id --csirt csirt.df18.co.id --admin admin.df18.co.id --www www.df18.co.id --www-csirt www.csirt.df18.co.id"
   sudo bash /opt/df18/current/ops/install.sh nginx $O --cert /etc/df18-acme-dns/config/live/df18.co.id
   for h in $H; do curl -s -o /dev/null -w "$h %{http_code}\n" --resolve $h:443:127.0.0.1 https://$h/; done
   ```

   Sertifikat ini tidak diperpanjang otomatis (berlaku 90 hari); langkah 8 menggantinya dengan sertifikat yang diperpanjang
   `certbot.timer`.

Hari H:

7. 🌐 ubah A record `@`, `csirt`, `www.csirt`, `admin` → `34.101.143.167` (`www` adalah CNAME ke `@`, jadi ikut). **Jangan ubah
   MX, mail, webmail, cpanel, autodiscover, SPF/DKIM yang ada.** Sejak saat ini situs lama di hosting cPanel tidak lagi diakses
   lewat domain. Pengunjung yang sudah sampai ke VM langsung mendapat HTTPS valid dari sertifikat langkah 6.
8. 🔒 setelah `dig +short df18.co.id @ns3.dnet.net.id` **dan** `@ns7.dnet.net.id` menunjukkan IP VM: ganti ke sertifikat biasa
   (webroot, diperpanjang otomatis), hapus sertifikat DNS (`cert-dns-clean` menolak selama nginx masih memakainya), lalu buka
   indexing:

   ```bash
   sudo bash /opt/df18/current/ops/install.sh cert df18.co.id $H
   sudo bash /opt/df18/current/ops/install.sh nginx $O --cert df18.co.id
   sudo bash /opt/df18/current/ops/install.sh cert-dns-clean
   printf '%s' true | sudo bash /opt/df18/current/ops/set-env.sh ALLOW_INDEXING
   sudo systemctl restart df18-web df18-admin
   sudo bash /opt/df18/current/ops/install.sh guard
   ```

9. Jalankan **Checklist verifikasi** di domain produksi, lalu 🌐 hapus record TXT `_acme-challenge` dari langkah 6.

## Operasional

| Tugas               | Perintah (🔒 kecuali disebut lain)                                                                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Deploy              | push ke `main` (🌐 atau _Run workflow_)                                                                                                              |
| Status              | `systemctl status df18-web df18-admin` · `systemctl list-timers 'df18*'` · `systemctl --failed`                                                      |
| Log                 | `journalctl -u df18-web -u df18-admin -f` · `journalctl -u 'df18-job@*' -p notice -n 50` · `/var/log/nginx/df18.*.log`                               |
| Memori              | `systemd-cgtop -m -1 \| head -15` · `free -m`                                                                                                        |
| Jalankan job manual | `sudo -u df18 /opt/df18/current/ops/run-job.sh sla-check`                                                                                            |
| Hapus cache konten  | otomatis dari Admin; manual: `sudo -u df18 node --env-file=/opt/df18/shared/.env /opt/df18/current/tools/revalidate.mjs pages settings`              |
| Rollback            | `ls -1dt /opt/df18/releases/*/` lalu `sudo -u df18 ln -sfn /opt/df18/releases/<sha> /opt/df18/current && sudo systemctl restart df18-web df18-admin` |
| Backup manual       | `sudo systemctl start df18-backup.service && journalctl -u df18-backup -n 5`                                                                         |
| Restore             | `mongorestore --uri="<MONGODB_URI>" --archive=<file>.archive.gz --gzip --nsInclude='df18.*' --drop` (**hanya** `df18.*`)                             |
| Ubah env            | `set-env.sh` (P5), lalu restart df18-web df18-admin                                                                                                  |
| Update unit/nginx   | kirim ulang `deploy/` (P4), lalu `install.sh system` / `install.sh nginx …`                                                                          |

## Checklist verifikasi

- `sudo bash /opt/df18/current/ops/install.sh guard` → dutafirza, mongod, nginx OK.
- Beranda ID/EN, CSIRT + lapor insiden, support (tamu & daftar akun, verifikasi email), lacak tiket.
- Admin: login + enrol 2FA, upload media (URL `storage.googleapis.com/df18-co-id-media/...`), lampiran tiket (bucket privat, unduh lewat admin).
- Edit konten di CMS → langsung tampil di situs (revalidate). Beacon analytics tercatat, IP klien benar di audit log.
- `curl -I https://<web>/api/cron/sla-check` → 404 dari luar. Timer berjalan tanpa error (`systemctl --failed`).

## Troubleshooting

| Gejala                                                                            | Penyebab & solusi                                                                                                                                              |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Daftar/login gagal `Transaction numbers are only allowed on a replica set member` | `MONGODB_TRANSACTIONS=false` belum ada di `.env` VM.                                                                                                           |
| `Authentication failed` (Mongo)                                                   | User `df18-app` belum dibuat/berbeda password → ulangi P6 (aman diulang).                                                                                      |
| Deploy gagal di `sudo: a password is required`                                    | `/etc/sudoers.d/df18` belum terpasang → `install.sh system`.                                                                                                   |
| Health check gagal setelah deploy                                                 | Rollback otomatis sudah jalan; cek `journalctl -u df18-web -u df18-admin -n 200`.                                                                              |
| Admin 403 setelah mengisi `ADMIN_IP_ALLOWLIST`                                    | Tambahkan `127.0.0.1` (health check lokal) dan IP kantor.                                                                                                      |
| Upload media gagal `SignatureDoesNotMatch` / 403                                  | HMAC salah atau SA belum `objectAdmin` di bucket → P3/P5.                                                                                                      |
| `cert-dns` lama tidak selesai, status `ns3.dnet.net.id=missing`                   | ns3 belum menyalin zona terbaru (bisa ±1 jam). Certbot menunggu sampai 3 hari; cek `cat /run/df18-acme-dns/status`.                                            |
| `install.sh nginx` gagal                                                          | `nginx -t` gagal: file lama dipulihkan otomatis dan nginx tidak di-reload. Baca pesan `nginx -t`.                                                              |
| df18 restart sendiri/OOM                                                          | Batas `df18.slice` tercapai (`journalctl -k \| grep -i oom`). Turunkan beban atau rencanakan upgrade VM ke e2-medium (butuh stop/start ±1–2 menit, jadwalkan). |
