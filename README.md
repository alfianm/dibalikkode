# DibalikKode

Publikasi teknologi berbahasa Indonesia: frontend publik + CMS "Ruang Redaksi" dalam satu aplikasi.

- **Next.js 16** (App Router, ISR) — halaman publik dirender statis dan disegarkan otomatis saat konten berubah.
- **Payload CMS 3** — admin di `/admin`, editor Lexical, draf + riwayat versi, pratinjau, peran pengguna.
- **PostgreSQL** — data konten; media disimpan di disk (`./media`).

## Menjalankan di lokal (tanpa Docker)

Butuh Node 22+ dan PostgreSQL yang berjalan.

```bash
createdb dibalikkode
cp .env.example .env        # isi DATABASE_URL, PAYLOAD_SECRET (openssl rand -hex 32), NEXT_PUBLIC_SERVER_URL=http://localhost:3000
npm install
npm run seed                # isi konten CONTOH + akun admin (kata sandi dicetak di terminal)
npm run dev                 # http://localhost:3000 dan http://localhost:3000/admin
```

Di mode dev, perubahan skema koleksi langsung di-*push* ke database. Konten seed bertag `contoh` dan ditulis akun "Redaksi DibalikKode" — ganti sebelum peluncuran. `npm run seed -- --reset` mengisi ulang dari awal.

## Struktur

```
src/
  app/(frontend)/     halaman publik: beranda, artikel, kategori, tag, penulis, cari, halaman statis
  app/(payload)/      admin & REST API Payload (custom.scss = tema brand admin)
  app/sitemap.ts, robots.ts, rss.xml, llms.txt, llms-full.txt, md/[slug]   ← SEO & GEO
  collections/        Articles, Categories, Tags, Pages, Media, Users
  globals/            SiteSettings (nama situs, sosial, izin crawler AI)
  components/admin/   logo admin + dasbor "Ruang Redaksi"
  components/site/    header, footer, indeks changelog, chevron sorotan
  components/article/ renderer Lexical, blok kode (Shiki), daftar isi
  lib/                query data, utilitas Lexical → Markdown/daftar isi, feed, OG image
  migrations/         migrasi database produksi
  seed/               konten contoh
```

## Fitur SEO & GEO

| Fitur | Di mana |
|---|---|
| Meta, canonical, Open Graph, Twitter card | `generateMetadata` tiap halaman |
| Gambar OG otomatis per artikel (judul di antara kurung kode) | `/artikel/<slug>/og` |
| JSON-LD: Organization, WebSite+SearchAction, TechArticle, BreadcrumbList, FAQPage, Person/ProfilePage, CollectionPage | halaman terkait |
| `sitemap.xml`, `robots.txt`, `rss.xml` | `src/app/` |
| Kotak **Ringkasan** di awal artikel (jawaban di depan) | field "Ringkasan" |
| `llms.txt`, `llms-full.txt`, versi Markdown tiap artikel (`/artikel/<slug>.md`) | `src/app/` + rewrite |
| Izinkan/blokir crawler AI dari CMS | Pengaturan Situs → Mesin pencari & AI |
| Sumber rujukan, riwayat revisi bertanggal, profil penulis (E-E-A-T) | tab artikel & koleksi Penulis |

Hasil Lighthouse pada build produksi lokal (beranda & artikel, mobile & desktop): Performance, Accessibility, Best Practices, SEO = 100.

## Beranda

- **Artikel sorotan**: artikel bertanda "Unggulan" terbaru (atau artikel terbaru). Tanpa sampul, tampil ilustrasi editor kode.
- **Deretan kategori**: menyaring "Artikel Terbaru" di tempat. Ikon tiap kategori dipilih di Kategori → Ikon.
- **Artikel Populer**: otomatis dari kunjungan 30 hari terakhir, atau manual (Pengaturan Situs → Beranda). Mode otomatis memakai pilihan manual selama data kunjungan belum ada.
- **Seri belajar**: buat di Konten → Seri belajar, lalu isi "Seri" dan "Bagian ke-" di artikel. Tampil di beranda, `/seri`, `/seri/<slug>`, dan di artikel (kotak posisi + tombol bagian berikutnya).
- **Snippet hari ini**: Konten → Snippet harian; beranda menampilkan satu per hari bergiliran.
- **Di balik tulisan**: penulis yang punya artikel terbit, dari koleksi Penulis & Pengguna.
- **Newsletter**: email tersimpan di Pengaturan → Pelanggan newsletter (lewat `/api/langganan`, dengan batas laju dan jebakan bot). Pengiriman email belum termasuk; ekspor dan kirim lewat layanan email pilihanmu.
- **Ikon sosial footer**: dari Pengaturan Situs → Media sosial, dikenali dari alamatnya (YouTube, GitHub, LinkedIn, X, Instagram).
- Artikel tanpa sampul memakai sampul pengganti bergaya kode dengan ikon kategorinya.

`npm run seed` pada database yang sudah berisi artikel hanya melengkapi isian beranda yang kosong (ikon kategori, halaman Kontak/Kebijakan Privasi/Syarat & Ketentuan, Artikel Populer, seri contoh, snippet contoh) tanpa menimpa apa pun.

## Fitur pembaca

Semua tanpa akun; data pribadi pembaca tidak dikirim ke server.

- **Progres baca & lanjutkan**: posisi baca tiap artikel disimpan di peramban. Artikel yang setengah dibaca menawarkan "Lanjutkan", beranda dan arsip menampilkan pengingat kecil di pojok, kartu artikel diberi garis progres atau label "Sudah dibaca", dan kartu seri menampilkan "2 dari 5 bagian selesai".
- **Simpan untuk nanti**: tombol di kepala artikel, daftarnya di `/tersimpan`.
- **Glosarium**: istilah di Konten → Glosarium otomatis ditandai (kemunculan pertama per artikel, bukan di judul/tautan/kode) dengan penjelasan singkat; halaman `/istilah` dan `/istilah/<slug>` (data terstruktur `DefinedTerm`).
- **Level kesulitan**: Pemula / Menengah / Lanjut di kolom samping artikel; tampil di kartu & artikel, saringan di `/artikel/level/<level>`.
- **Tautan ke subjudul**: tombol # di setiap judul bagian menyalin tautan langsung ke bagian itu.
- **"Apakah artikel ini membantu?"**: jawaban + alasan masuk ke Analytics di Ruang Redaksi.

## Newsletter

- Atur SMTP di `.env` (lihat `.env.example`; Resend, Brevo, Mailchimp Transactional, atau SMTP lain). Alamat `EMAIL_FROM` harus dari domain yang sudah diverifikasi di layanan email.
- Ruang Redaksi → **Newsletter**: tulis edisi, pilih artikel (otomatis terpilih: artikel baru sejak edisi terakhir), kirim uji ke diri sendiri, lalu kirim ke semua pelanggan aktif.
- Setiap email memuat tautan berhenti berlangganan (konfirmasi di `/langganan/berhenti`) dan header `List-Unsubscribe` sekali klik untuk Gmail/Apple Mail. Pelanggan yang berhenti tidak pernah dikirimi lagi; mendaftar ulang mengaktifkannya kembali.
- **Rangkuman mingguan otomatis**: jadwalkan cron di VPS, misalnya setiap Senin 08.00 WIB:

  ```cron
  0 1 * * 1  curl -fsS -X POST -H "x-segarkan: $PAYLOAD_SECRET" https://domainmu/api/newsletter/otomatis
  ```

  Edisi hanya terkirim bila ada artikel baru sejak edisi terakhir.

## Iklan

Diatur di Ruang Redaksi → **Iklan**. Semua slot mati sampai "Tampilkan iklan di situs" dicentang.

- Empat slot tetap: tengah artikel (sebelum subjudul, hanya di artikel ≥8 blok), akhir artikel (sebelum artikel terkait), samping beranda (di bawah Artikel Populer), dan satu kartu di antara artikel ke-6 dan ke-7 pada arsip, kategori, dan tag. Paling banyak dua iklan per artikel. Tidak ada iklan di judul, di atas lipatan, di pratinjau draf, atau yang melayang.
- Tiap slot bisa diisi **Google AdSense** (ID unit) atau **sponsor langsung** (gambar 6:5 dan/atau teks, tautan `rel="sponsored"`). Semua berlabel "Iklan".
- Unit AdSense berukuran pasti (300×250, 336×280 di kolom artikel, 240×400 di kartu sempit), jadi teks tidak bergeser saat iklan datang. Skrip Google baru dimuat saat slot mendekati layar. Slot yang tidak terisi disembunyikan saat tidak sedang terlihat.
- `/ads.txt` dibuat otomatis dari ID penayang, ditambah baris dari kolom "Baris ads.txt tambahan".
- Di mode dev unit AdSense tampil sebagai kotak penanda (Google tidak menayangkan iklan ke localhost); sponsor langsung tampil apa adanya.

Sebelum mengaktifkan AdSense:

1. Matikan **Iklan otomatis** di dasbor AdSense. Kalau tetap aktif, Google menyisipkan iklan melayang dan layar penuh sendiri.
2. Perbarui halaman **Kebijakan Privasi**. Isi contohnya menyatakan situs tidak memasang iklan, sedangkan AdSense memakai cookie pihak ketiga.
3. Untuk pengunjung dari Eropa/Inggris, Google mewajibkan banner persetujuan (CMP) bersertifikat; yang paling mudah adalah pesan privasi bawaan AdSense (Privasi & pesan).

## Kunjungan & komentar

- **Kunjungan** dihitung `/api/kunjungan` (dipanggil `sendBeacon` dari halaman artikel): satu per artikel per hari per peramban, kunjungan ulang IP yang sama dalam 6 jam diabaikan, bot dan peramban headless tidak dihitung. Disimpan per hari di tabel `article_views`, tanpa IP atau cookie. Angka "x dibaca" di halaman ikut segar paling lambat 10 menit.
- **Komentar** memakai [Giscus](https://giscus.app) (GitHub Discussions). Aktifkan Discussions di repositori publik, pasang aplikasi giscus, lalu isi Pengaturan Situs → Komentar. Selama kosong, bagian komentar dan jumlahnya tidak tampil. Widget baru dimuat saat pembaca menggulir ke bagian komentar.

## Ruang Redaksi (admin)

Kerangka admin ditulis sendiri di `src/components/admin/`; halaman daftar & form edit tetap bawaan Payload (draf, versi, pratinjau, editor Lexical) dengan tema yang sama (`src/app/(payload)/custom.scss`).

- **Sidebar** (`Nav.tsx`, `NavShell.tsx`): menu dikelompokkan Konten / Audiens / Wawasan, menyesuaikan peran pengguna; tetap terbuka di layar ≥1025px.
- **Header**: pencarian global `Ctrl/⌘ + K` (`Search.tsx`) untuk fitur, artikel, kategori, halaman; lonceng notifikasi aktivitas (`Notifications.tsx`).
- **Dashboard** (`views/Dashboard.tsx`): KPI dengan pembanding periode sebelumnya, grafik kunjungan 7/30/90 hari, aksi cepat, artikel & aktivitas terbaru.
- **Analytics** `/admin/analytics`, **Optimasi SEO** `/admin/seo` (audit per artikel + tingkat situs), **Laporan** `/admin/laporan` (rekap 12 bulan + unduh CSV dari `/api/laporan`), **Komentar** `/admin/komentar`, **Aktivitas** `/admin/aktivitas`.
- Semua angka berasal dari database (`src/lib/admin-data.ts`); bagian tanpa data menampilkan keadaan kosong, bukan angka contoh.

## Peran di Ruang Redaksi

- **Admin** — semua akses, termasuk pengguna dan Pengaturan Situs.
- **Editor** — menyunting dan menerbitkan semua artikel, kategori, halaman.
- **Penulis** — menulis artikelnya sendiri sebagai draf; penerbitan oleh editor.

Tanggal terbit di masa depan = artikel terjadwal; muncul otomatis paling lambat 10 menit setelah waktunya.

## Mengubah skema

Setelah menambah/mengubah field koleksi:

```bash
npm run generate:types
npm run migrate:create nama-perubahan   # buat file migrasi untuk produksi
```

Migrasi dijalankan otomatis saat server produksi pertama kali menginisialisasi Payload (`prodMigrations`), atau manual dengan `npm run migrate`.

## Uji mode produksi di lokal

Pakai database terpisah. Database dev skemanya di-*push* otomatis oleh mode dev, sehingga migrasi produksi akan berhenti menunggu konfirmasi "data loss" di terminal dan halaman yang membaca database ikut tertahan.

```bash
createdb dibalikkode_prod
export DATABASE_URL=postgresql://localhost:5432/dibalikkode_prod
npm run migrate            # skema dari file migrasi, sama seperti di VPS
npm run build
PORT=3100 npm start        # server standalone + aset statis + font OG, seperti di Docker
```

Buka `http://localhost:3100/admin` untuk membuat akun pertama. `next start` tidak dipakai karena tidak mendukung `output: 'standalone'`.

## Deploy ke VPS dengan Docker

```bash
cp .env.example .env
# isi: POSTGRES_PASSWORD, PAYLOAD_SECRET, NEXT_PUBLIC_SERVER_URL=https://domainmu
docker compose up -d --build
```

- Aplikasi mendengarkan di `127.0.0.1:3000`; pasang Caddy/Nginx di depannya untuk HTTPS.
- Volume: `pgdata` (database), `media` (unggahan), `nextcache` (cache ISR & gambar).
- Saat `docker build` database belum tersedia, jadi halaman dibangun kosong lalu `docker/start.sh` menyegarkan cache begitu server siap.
- Akun admin pertama: buka `https://domainmu/admin` — Payload meminta membuat pengguna pertama bila database kosong. Setelah masuk, ubah perannya menjadi Admin bila perlu.
- Backup: `docker compose exec db pg_dump -U dibalikkode dibalikkode > backup.sql` dan salin volume `media`.
