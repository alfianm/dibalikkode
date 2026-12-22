# DibalikKode --- Brand & UI Guidelines

**Tagline:** Cerita, Proses, dan Teknologi.\
**Arah visual:** Editorial Tech --- modern, bersih, tenang, dan nyaman
untuk membaca artikel dalam waktu lama.\
**Revisi palet (5 Nov 2026):** netral slate/navy diganti grafit tanpa rona
biru; aksen memakai biru yang diambil langsung dari file logo.

## 1. Identitas visual

DibalikKode adalah blog teknologi yang membahas AI, programming,
software, infrastruktur, tools, eksperimen, dan perspektif di balik
perkembangan teknologi.

Identitas visual harus terasa seperti publikasi teknologi independen:
profesional, mudah dibaca, tidak terlalu ramai, dan tidak menyerupai
dashboard SaaS.

Prinsip desain: - **Readable first:** kenyamanan membaca lebih penting
daripada dekorasi. - **Calm and focused:** gunakan warna aksen
secukupnya. - **Editorial, not dashboard:** layout dan tipografi
mendukung artikel. - **Consistent:** gunakan token warna yang sama di
seluruh halaman. - **Accessible:** jaga kontras teks dan latar belakang.

## 2. Palet warna utama

Palet sebelumnya (slate `#0F172A` + Electric Blue `#2563EB`) identik dengan
palet bawaan Tailwind sehingga situs mudah terasa generik. Palet ini
menggantinya dengan netral **grafit** yang diambil dari dunia kerja penulis
kode: bezel monitor, tuts keyboard, dan kertas cetak, ditambah **satu**
aksen biru yang diambil dari logo.

### Primary --- Grafit

  Token             Hex         Penggunaan
  ----------------- ----------- ------------------------------------------
  `primary`         `#1A1917`   Teks utama, heading, blok sorotan, footer
  `primary-hover`   `#2B2A27`   Hover elemen grafit
  `primary-soft`    `#F2F1EC`   Latar lembut untuk chip dan kolom cari

Grafit hangat terbaca hitam yang tenang tanpa rona biru, sehingga biru logo
menjadi satu-satunya warna yang menonjol.

### Accent --- Biru Logo

  Token                   Hex         Penggunaan
  ----------------------- ----------- ------------------------------------
  `secondary`             `#1C5BF0`   Link, tombol utama, item aktif,
                                      label kategori (diambil dari logo)
  `secondary-hover`       `#1748C4`   Hover link dan tombol
  `secondary-soft`        `#EDF2FE`   Kotak ringkasan, sorotan kecil

Biru logo adalah aksen, bukan warna latar. Satu biru untuk semua aksen:
jangan menambah biru lain.

## 3. Warna pendukung

  Token            Hex         Penggunaan
  ---------------- ----------- ---------------------------------------
  `background`     `#F6F5F1`   Latar utama halaman (kertas cetak netral)
  `surface`        `#FFFFFF`   Kartu artikel, navbar, panel
  `text-primary`   `#1A1917`   Judul dan teks utama
  `text-body`      `#3F3D39`   Isi artikel dan paragraf
  `text-muted`     `#6B6862`   Metadata, tanggal, deskripsi sekunder
  `border`         `#E4E2DC`   Garis pembatas dan border
  `surface-blue`   `#EDF2FE`   Highlight atau callout biru

### Warna status (bukan dekorasi)

  Arti                    Hex         Penggunaan
  ----------------------- ----------- ---------------------------------
  Berhasil / terbit       `#15803D`   Status terbit, formulir berhasil
  Galat / perlu ditindak  `#B91C1C`   Pesan galat, audit SEO gagal
  Populer                 `#EA580C`   Ikon "Artikel Populer" saja

### Proporsi visual

Gunakan sebagai panduan awal, bukan aturan kaku: - **70--80%** warna
netral: putih dan latar `#F6F5F1`. - **15--20%** grafit dan warna teks. -
**5--10%** biru sebagai aksen.

Hindari biru untuk paragraf panjang atau area latar yang luas, termasuk
gradasi biru muda di kepala halaman.

### Kontras yang sudah diukur

  Pasangan                                   Rasio
  ------------------------------------------ -------
  Teks utama `#1A1917` di latar `#F6F5F1`     16,1:1
  Teks redup `#6B6862` di latar `#F6F5F1`     5,1:1
  Biru `#1C5BF0` di putih                     5,5:1
  Teks putih di tombol `#1C5BF0`              5,5:1
  Teks redup gelap `#A19D94` di `#1D1C1A`     6,3:1
  Biru gelap `#7EA6FF` di `#1D1C1A`           7,1:1

## 4. Aturan penggunaan warna

  Komponen                    Warna yang disarankan
  --------------------------- ------------------------------------
  Logo                        File logo asli (navy + biru), tidak diwarnai ulang
  Navbar                      `#FFFFFF`
  Judul halaman dan artikel   `#1A1917`
  Isi artikel                 `#3F3D39`
  Link artikel                `#1C5BF0`
  Link hover                  `#1748C4`
  Label kategori              Teks `#1C5BF0` dengan titik kecil, tanpa latar
  Metadata artikel            `#6B6862`
  Background halaman          `#F6F5F1`
  Kartu artikel               `#FFFFFF`
  Border / divider            `#E4E2DC`
  Callout informasi           `#EDF2FE`
  Blok sorotan beranda        `#1A1917` dengan kurung `< >` logo
  Footer                      `#1A1917` dengan teks terang

## 5. Tipografi

### Rekomendasi font

  Penggunaan        Font                Catatan
  ----------------- ------------------- ----------------------------------
  Heading           Plus Jakarta Sans   Tegas, modern, cocok untuk judul
  Body artikel      Inter               Netral dan nyaman dibaca
  Alternatif body   Source Sans 3       Cocok untuk teks editorial

Gunakan maksimal dua keluarga font agar tampilan tetap konsisten.

### Skala tipografi

  Elemen           Ukuran desktop Berat
  -------------- ---------------- ----------
  H1 halaman            40--48 px 700
  H1 artikel            36--44 px 700
  H2                    28--32 px 650--700
  H3                    22--24 px 600--650
  H4                    18--20 px 600
  Body artikel              18 px 400
  Metadata              13--14 px 400--500
  Caption               13--14 px 400

### Pengaturan keterbacaan

-   Ukuran teks isi: **18 px**.
-   Line height: **1.75**.
-   Lebar kolom artikel: **720--760 px**.
-   Jarak antarparagraf: **1--1.25em**.
-   Buat paragraf tetap ringkas dan mudah dipindai.
-   Pada layar kecil, ukuran body dapat menjadi 16--17 px jika
    diperlukan.

## 6. Layout dan komponen blog

### Navbar

-   Background putih.
-   Logo DibalikKode di sisi kiri.
-   Navigasi sederhana: Artikel, AI, Programming, Software, dan Tentang.
-   Border bawah tipis `#E4E2DC`.
-   Link aktif menggunakan Biru Logo.
-   Hindari navbar terlalu tinggi atau penuh elemen.

### Hero section

-   Gunakan heading besar dengan pesan editorial yang jelas.
-   Deskripsi singkat menjelaskan cakupan blog.
-   Background putih atau `#F6F5F1`.
-   Gunakan biru hanya untuk aksen kecil.

Contoh copy:

> **Memahami teknologi, lebih dari sekadar menggunakannya.**\
> Eksplorasi AI, programming, software, dan cerita di balik teknologi
> yang kita gunakan setiap hari.

### Kartu artikel

-   Background putih.
-   Border `#E4E2DC`.
-   Radius 12--16 px.
-   Judul grafit, label kategori biru (teks, bukan pil), dan metadata muted.
-   Hover cukup dengan perubahan border, warna link, atau elevasi sangat
    halus.
-   Tanpa foto, sampul memakai kurung `< >` logo dengan komposisi berbeda
    per kategori.

### Halaman artikel

-   Area baca utama 720--760 px.
-   Kepala artikel editorial di atas latar biasa, bukan kartu bergradasi.
-   Tampilkan judul, kategori, penulis, tanggal, dan estimasi waktu baca
    dengan hierarki jelas.
-   Isi artikel menggunakan `#3F3D39`.
-   Link menggunakan `#1C5BF0`.
-   Gambar artikel tidak boleh mengganggu lebar kolom teks.
-   Daftar isi dapat ditempatkan di sisi kanan pada layar lebar dan
    menjadi collapsible pada layar kecil.

### Footer

-   Background `#1A1917`.
-   Teks utama putih.
-   Teks sekunder `#A19D94`.
-   Link menggunakan biru terang `#A5C0FF` yang tetap terbaca.
-   Sertakan deskripsi singkat DibalikKode dan navigasi penting.

## 7. Dark mode

Dark mode adalah tema alternatif, bukan sekadar membalik warna secara
otomatis.

  Token           Light mode   Dark mode
  --------------- ------------ -----------
  Background      `#F6F5F1`    `#141413`
  Surface         `#FFFFFF`    `#1D1C1A`
  Primary text    `#1A1917`    `#F2F1EC`
  Body text       `#3F3D39`    `#D0CDC5`
  Muted text      `#6B6862`    `#A19D94`
  Border          `#E4E2DC`    `#33312D`
  Link / accent   `#1C5BF0`    `#7EA6FF`
  Soft accent     `#EDF2FE`    `#1B2440`

Gunakan latar arang (grafit sangat gelap), bukan hitam murni dan bukan
navy. Pastikan warna link dan teks memiliki kontras yang cukup.

## 8. CSS custom properties

``` css
:root {
  /* Brand */
  --color-primary: #1A1917;
  --color-primary-hover: #2B2A27;
  --color-secondary: #1C5BF0;
  --color-secondary-hover: #1748C4;
  --color-secondary-soft: #EDF2FE;

  /* Light theme */
  --color-background: #F6F5F1;
  --color-surface: #FFFFFF;
  --color-text-primary: #1A1917;
  --color-text-body: #3F3D39;
  --color-text-muted: #6B6862;
  --color-border: #E4E2DC;

  /* Typography */
  --font-heading: "Plus Jakarta Sans", sans-serif;
  --font-body: "Inter", sans-serif;

  /* Reading */
  --article-font-size: 18px;
  --article-line-height: 1.75;
  --article-max-width: 760px;

  /* Shape */
  --radius-card: 14px;
  --radius-button: 8px;
}

[data-theme="dark"] {
  --color-background: #141413;
  --color-surface: #1D1C1A;
  --color-text-primary: #F2F1EC;
  --color-text-body: #D0CDC5;
  --color-text-muted: #A19D94;
  --color-border: #33312D;
  --color-secondary: #7EA6FF;
  --color-secondary-hover: #A5C0FF;
  --color-secondary-soft: #1B2440;
}
```

Sumber kebenaran token di kode: `src/app/(frontend)/globals.css` (situs)
dan `src/app/(payload)/custom.scss` (Ruang Redaksi).

## 9. Prinsip yang harus dihindari

-   Jangan menggunakan terlalu banyak warna aksen: satu biru saja.
-   Jangan memakai palet bawaan framework (slate/blue Tailwind) apa adanya.
-   Jangan menjadikan seluruh halaman berwarna gelap atau biru.
-   Hindari gradient pada tombol, kartu, dan kepala halaman.
-   Hindari bola atau lingkaran transparan sebagai hiasan latar.
-   Hindari shadow tebal dan glassmorphism berlebihan.
-   Jangan menggunakan ukuran teks artikel terlalu kecil.
-   Jangan membuat lebar paragraf terlalu panjang.
-   Jangan menggunakan abu-abu terlalu pucat untuk teks penting.
-   Jangan menambahkan dekorasi yang mengganggu fokus membaca.

## 10. Ringkasan keputusan desain

  Aspek                 Keputusan
  --------------------- -------------------------------
  Brand direction       Editorial Tech
  Primary               Grafit `#1A1917`
  Accent                Biru Logo `#1C5BF0`
  Background            Kertas netral `#F6F5F1`
  Surface               White `#FFFFFF`
  Dark mode             Arang `#141413` / `#1D1C1A`
  Heading font          Plus Jakarta Sans
  Body font             Inter
  Article width         720--760 px
  Article font size     18 px
  Article line height   1.75
  Overall feel          Clean, modern, calm, readable

**Arah akhir:** DibalikKode harus terasa seperti jurnal teknologi
independen yang mengutamakan isi tulisan. Grafit memberi ketenangan dan
kesan cetak, biru logo menjadi satu-satunya penanda identitas, sedangkan
ruang kosong dan tipografi yang rapi menjaga kenyamanan membaca.
