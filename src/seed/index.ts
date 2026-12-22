/**
 * Seed konten CONTOH untuk pengembangan lokal. Semua artikel diberi tag "contoh"
 * dan ditulis oleh akun "Redaksi DibalikKode" — ganti atau hapus sebelum situs diluncurkan.
 *
 *   npm run seed            → isi database kosong
 *   npm run seed -- --reset → hapus konten lama lalu isi ulang
 */
import 'dotenv/config'

import { randomBytes } from 'node:crypto'

import { getPayload } from 'payload'

import config from '../payload.config'
import { seedHomeExtras } from './extras'
import { b, c, callout, code, doc, faq, h2, h3, p, quote, ul } from './lexical'

const ctx = { disableRevalidate: true }
const daysAgo = (n: number) => new Date(Date.now() - n * 864e5).toISOString()

async function main() {
  const payload = await getPayload({ config })
  const reset = process.argv.includes('--reset')

  if (reset) {
    for (const collection of ['articles', 'tags', 'categories', 'pages'] as const) {
      await payload.delete({ collection, where: { id: { exists: true } }, context: ctx })
    }
    payload.logger.info('Konten lama dihapus.')
  } else if ((await payload.count({ collection: 'articles' })).totalDocs > 0) {
    payload.logger.info('Database sudah berisi artikel. Hanya melengkapi isian beranda yang masih kosong; pakai --reset untuk mengisi ulang.')
    await seedHomeExtras(payload)
    process.exit(0)
  }

  // ---------- Pengguna ----------
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@dibalikkode.local'
  let adminPassword: string | null = null
  const existingAdmin = await payload.find({ collection: 'users', where: { email: { equals: adminEmail } }, limit: 1 })
  const admin =
    existingAdmin.docs[0] ??
    (await payload.create({
      collection: 'users',
      context: ctx,
      data: {
        email: adminEmail,
        password: (adminPassword = process.env.SEED_ADMIN_PASSWORD || randomBytes(9).toString('base64url')),
        name: 'Redaksi DibalikKode',
        role: 'admin',
        jobTitle: 'Tim redaksi',
        bio: 'Akun redaksi bawaan. Ganti nama, foto, dan bio ini dengan profil penulis sungguhan dari menu Penulis & Pengguna.',
        expertise: ['AI', 'Programming', 'Infrastruktur'],
      },
    }))

  // ---------- Taksonomi ----------
  const cats = Object.fromEntries(
    await Promise.all(
      (
        [
          ['AI', 'Cara kerja model bahasa, RAG, agen, dan dampaknya pada cara kita membangun software.', true, 1],
          ['Programming', 'Bahasa, pola, dan kebiasaan menulis kode yang tetap enak dibaca enam bulan kemudian.', true, 2],
          ['Software', 'Database, arsitektur, dan keputusan teknis di balik aplikasi yang kita pakai.', true, 3],
          ['Infrastruktur', 'Container, deployment, jaringan, dan semua yang membuat kode benar-benar berjalan.', false, 4],
          ['Tools', 'Editor, terminal, dan alat kerja yang layak dipelajari lebih dalam.', false, 5],
        ] as const
      ).map(async ([name, description, showInNav, order]) => {
        const d = await payload.create({ collection: 'categories', context: ctx, data: { name, description, showInNav, order } })
        return [name, d.id] as const
      }),
    ),
  )

  const tags = Object.fromEntries(
    await Promise.all(
      ['contoh', 'llm', 'postgresql', 'docker', 'git', 'rag', 'performa'].map(async (name) => {
        const d = await payload.create({ collection: 'tags', context: ctx, data: { name } })
        return [name, d.id] as const
      }),
    ),
  )

  const T = (...names: string[]) => ['contoh', ...names].map((n) => tags[n])

  // ---------- Artikel ----------
  const articles: any[] = [
    {
      title: 'Apa yang sebenarnya terjadi saat kamu mengirim prompt ke model bahasa',
      category: cats['AI'],
      tags: T('llm'),
      featured: true,
      publishedAt: daysAgo(2),
      description:
        'Dari teks menjadi token, token menjadi vektor, lalu satu kata ditebak setiap kali. Penjelasan alur inferensi LLM tanpa matematika berat.',
      summary:
        'Model bahasa tidak membaca kalimat seperti manusia. Prompt dipecah menjadi token, setiap token diubah menjadi vektor, lalu lapisan attention menghitung hubungan antartoken. Hasil akhirnya adalah peluang untuk token berikutnya — dan jawaban panjang hanyalah proses menebak satu token yang diulang ratusan kali.',
      content: doc(
        p('Ketika kamu mengetik pertanyaan dan menekan Enter, rasanya seperti mengirim pesan ke seseorang yang sedang membaca. Kenyataannya, yang terjadi di server jauh lebih mekanis — dan memahami mekanismenya membantu kita menulis prompt yang lebih baik serta mengerti kenapa model kadang "mengarang".'),
        h2('Langkah 1: teks dipecah menjadi token'),
        p('Model tidak melihat huruf atau kata, melainkan ', b('token'), ': potongan teks yang sering muncul bersama. Kata umum bahasa Inggris sering menjadi satu token, sedangkan kata bahasa Indonesia yang panjang bisa terpecah menjadi beberapa bagian.'),
        code('python', `
import tiktoken

enc = tiktoken.get_encoding("cl100k_base")
tokens = enc.encode("Memahami teknologi lebih dari sekadar menggunakannya")
print(len(tokens), tokens[:8])
print([enc.decode([t]) for t in tokens])
`, 'hitung_token.py'),
        p('Inilah alasan batas konteks dan biaya API dihitung dalam token, bukan kata. Teks berbahasa Indonesia biasanya memakan lebih banyak token daripada teks bahasa Inggris dengan makna yang sama.'),
        h2('Langkah 2: token menjadi vektor'),
        p('Setiap token dipetakan ke ', b('embedding'), ' — deretan angka yang mewakili maknanya. Token dengan makna mirip berakhir di posisi yang berdekatan dalam ruang vektor tersebut. Posisi token di dalam kalimat juga ditambahkan sebagai informasi, karena "anjing menggigit orang" dan "orang menggigit anjing" punya token yang sama dengan arti berbeda.'),
        h2('Langkah 3: attention menimbang konteks'),
        p('Di setiap lapisan transformer, mekanisme ', b('attention'), ' membuat setiap token "melihat" token lain dan memutuskan mana yang relevan. Pada kalimat "Bank itu tutup karena banjir", attention membantu model mengaitkan "bank" dengan "banjir" sehingga maknanya condong ke bangunan, bukan tepi sungai.'),
        callout('info', 'Attention adalah alasan prompt yang menaruh instruksi penting di awal dan mengulanginya di akhir sering bekerja lebih baik pada konteks panjang: informasi di tengah dokumen panjang lebih mudah "tenggelam".', 'Implikasi praktis'),
        h2('Langkah 4: satu token ditebak, lalu diulang'),
        p('Lapisan terakhir menghasilkan daftar peluang untuk setiap token di kosakata. Model memilih satu token — tidak selalu yang paling mungkin, tergantung parameter seperti ', c('temperature'), ' dan ', c('top_p'), ' — lalu menambahkannya ke input dan mengulang seluruh proses.'),
        ul([
          [c('temperature'), ' rendah: jawaban lebih konsisten dan cenderung sama setiap kali.'],
          [c('temperature'), ' tinggi: pilihan token lebih beragam, cocok untuk ide, berisiko untuk fakta.'],
          ['Jawaban panjang = ratusan kali putaran tebak-satu-token.'],
        ]),
        h2('Kenapa model bisa "mengarang"'),
        p('Model dilatih untuk menghasilkan kelanjutan yang ', b('masuk akal'), ', bukan yang ', b('benar'), '. Bila datanya tidak memuat jawaban, kelanjutan yang paling masuk akal bisa berupa nama paper atau versi library yang tidak pernah ada. Karena itu sistem seperti RAG menempelkan dokumen sumber ke prompt, agar tebakan model berpijak pada teks nyata.'),
        quote('Model bahasa adalah mesin penebak kelanjutan yang sangat baik. Tugas kita adalah memberi konteks yang membuat tebakan benar menjadi tebakan paling mungkin.'),
        faq([
          ['Apakah model bahasa memahami arti kata?', 'Model mempelajari pola statistik hubungan antarkata dari data yang sangat besar. Pola ini cukup kaya untuk meniru pemahaman dalam banyak tugas, tetapi model tidak memiliki akses ke dunia nyata selain teks yang diberikan.'],
          ['Kenapa jawaban berbeda walau prompt sama?', 'Karena pemilihan token memakai sampling. Dengan temperature di atas nol, token yang peluangnya sedikit lebih kecil tetap bisa terpilih, sehingga jalannya jawaban bercabang.'],
          ['Apa itu context window?', 'Jumlah token maksimum yang bisa diproses model sekaligus, mencakup prompt, riwayat percakapan, dan jawaban yang sedang ditulis.'],
        ]),
      ),
      sources: [
        { title: 'Attention Is All You Need', publisher: 'arXiv', url: 'https://arxiv.org/abs/1706.03762' },
        { title: 'tiktoken', publisher: 'GitHub', url: 'https://github.com/openai/tiktoken' },
      ],
      revisions: [{ date: daysAgo(1), note: 'Menambahkan bagian tentang temperature dan top_p.' }],
    },
    {
      title: 'Membaca EXPLAIN ANALYZE di PostgreSQL tanpa pusing',
      category: cats['Software'],
      tags: T('postgresql', 'performa'),
      publishedAt: daysAgo(6),
      description:
        'Cara membaca rencana eksekusi query PostgreSQL dari bawah ke atas, mengenali Seq Scan yang mahal, dan memutuskan kapan index benar-benar membantu.',
      summary:
        'Rencana EXPLAIN dibaca dari node paling dalam ke atas. Bandingkan baris perkiraan (rows) dengan baris aktual: selisih besar berarti statistik basi atau kondisi yang sulit ditebak planner. Seq Scan tidak selalu buruk — pada tabel kecil atau query yang mengambil sebagian besar baris, itu pilihan tercepat.',
      content: doc(
        p('Query lambat jarang diselesaikan dengan menebak. PostgreSQL sudah memberi tahu persis apa yang ia kerjakan — kita hanya perlu tahu cara membacanya.'),
        h2('Jalankan dengan ANALYZE dan BUFFERS'),
        p(c('EXPLAIN'), ' saja hanya menampilkan rencana. Tambahkan ', c('ANALYZE'), ' agar query benar-benar dijalankan dan waktu aktual ikut dicatat.'),
        code('sql', `
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, title
FROM articles
WHERE category_id = 3
  AND published_at > now() - interval '30 days'
ORDER BY published_at DESC
LIMIT 20;
`),
        callout('peringatan', 'ANALYZE benar-benar mengeksekusi query. Untuk UPDATE atau DELETE, bungkus dengan BEGIN … ROLLBACK agar data tidak berubah.', 'Hati-hati di produksi'),
        h2('Baca dari dalam ke luar'),
        p('Setiap baris berawalan ', c('->'), ' adalah node. Node yang paling menjorok ke kanan dijalankan lebih dulu, lalu hasilnya naik ke node induk.'),
        code('text', `
Limit  (cost=0.43..18.20 rows=20) (actual time=0.04..0.21 rows=20 loops=1)
  ->  Index Scan Backward using articles_published_at_idx on articles
        (cost=0.43..812.10 rows=914) (actual time=0.03..0.19 rows=20 loops=1)
        Filter: (category_id = 3)
        Rows Removed by Filter: 41
`),
        h3('Tiga angka yang paling penting'),
        ul([
          [b('rows perkiraan vs actual rows'), ' — selisih puluhan kali lipat adalah tanda pertama masalah.'],
          [b('actual time'), ' — waktu mulai..selesai per loop, dalam milidetik.'],
          [b('loops'), ' — kalikan waktu dengan loops untuk mendapat total sebenarnya pada nested loop.'],
        ]),
        h2('Kapan index tidak dipakai'),
        p('Planner memilih Seq Scan bila memperkirakan sebagian besar baris akan diambil, atau tabelnya kecil. Itu sering keputusan yang benar. Yang perlu dicurigai adalah Seq Scan pada tabel besar yang hanya mengembalikan sedikit baris — di situ index komposit seperti ', c('(category_id, published_at)'), ' biasanya membantu.'),
        h2('Statistik basi'),
        p('Bila perkiraan baris meleset jauh, jalankan ', c('ANALYZE nama_tabel;'), ' untuk memperbarui statistik. Autovacuum biasanya menangani ini, tetapi setelah impor data besar, statistik bisa tertinggal.'),
      ),
      sources: [{ title: 'Using EXPLAIN', publisher: 'PostgreSQL Documentation', url: 'https://www.postgresql.org/docs/current/using-explain.html' }],
    },
    {
      title: 'Kenapa build Docker kamu lambat: urutan layer dan cache',
      category: cats['Infrastruktur'],
      tags: T('docker', 'performa'),
      publishedAt: daysAgo(11),
      description:
        'Docker menyimpan cache per layer. Mengubah urutan COPY dan RUN bisa mengubah build dari beberapa menit menjadi beberapa detik.',
      summary:
        'Setiap instruksi Dockerfile menghasilkan layer yang di-cache. Begitu satu layer berubah, semua layer setelahnya dibangun ulang. Salin file manifest dependensi lebih dulu, instal dependensi, baru salin kode — sehingga perubahan kode tidak memicu instal ulang paket.',
      content: doc(
        p('Kamu mengubah satu baris CSS, lalu build Docker kembali mengunduh ratusan paket npm. Penyebabnya hampir selalu sama: urutan instruksi di Dockerfile.'),
        h2('Cache bekerja berurutan'),
        p('Docker memeriksa setiap instruksi dari atas. Selama instruksi dan file yang disalin tidak berubah, layer lama dipakai ulang. Begitu ada yang berubah, ', b('semua instruksi setelahnya'), ' dijalankan ulang.'),
        h3('Urutan yang membuang cache'),
        code('dockerfile', `
FROM node:22-alpine
WORKDIR /app
COPY . .
RUN npm ci
RUN npm run build
`, 'Dockerfile (lambat)'),
        p(c('COPY . .'), ' menyalin seluruh kode. Setiap perubahan file apa pun membatalkan cache, termasuk layer ', c('npm ci'), ' di bawahnya.'),
        h3('Urutan yang menjaga cache'),
        code('dockerfile', `
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build
`, 'Dockerfile (cepat)'),
        p('Sekarang ', c('npm ci'), ' hanya diulang bila ', c('package-lock.json'), ' berubah.'),
        h2('Jangan lupa .dockerignore'),
        p('Tanpa ', c('.dockerignore'), ', folder ', c('node_modules'), ', ', c('.git'), ', dan hasil build lokal ikut dikirim sebagai build context. Selain memperlambat, isi folder itu bisa membatalkan cache tanpa alasan.'),
        code('text', `
node_modules
.next
.git
media
*.log
`, '.dockerignore'),
        callout('catatan', 'Untuk dependensi yang diunduh berulang di CI, BuildKit mendukung cache mount (RUN --mount=type=cache,target=/root/.npm) sehingga paket tetap tersimpan walau layer dibangun ulang.'),
      ),
      sources: [{ title: 'Optimize cache usage in builds', publisher: 'Docker Docs', url: 'https://docs.docker.com/build/cache/optimize/' }],
    },
    {
      // Sengaja tanpa ringkasan: muncul di antrean merah Ruang Redaksi sebagai contoh.
      title: 'Git rebase atau merge? Pilih berdasarkan riwayat yang ingin kamu ceritakan',
      category: cats['Programming'],
      tags: T('git'),
      publishedAt: daysAgo(19),
      description: '',
      summary: '',
      content: doc(
        p('Perdebatan rebase versus merge sering terdengar seperti soal selera. Sebenarnya keduanya menjawab pertanyaan berbeda: apakah riwayat Git adalah catatan apa adanya, atau cerita yang disunting agar mudah dibaca.'),
        h2('Merge menyimpan apa yang terjadi'),
        p(c('git merge'), ' membuat commit penggabung yang punya dua induk. Riwayat menunjukkan bahwa dua cabang pernah berjalan paralel — jujur, tapi bisa ramai.'),
        h2('Rebase menyunting cerita'),
        p(c('git rebase main'), ' memindahkan commit cabangmu ke ujung ', c('main'), ' seolah kamu baru mulai bekerja dari sana. Hasilnya garis lurus yang mudah dibaca dengan ', c('git log --oneline'), '.'),
        code('bash', `
git switch fitur-pencarian
git fetch origin
git rebase origin/main
# selesaikan konflik bila ada, lalu
git push --force-with-lease
`),
        callout('peringatan', 'Jangan rebase cabang yang sudah dipakai orang lain. Rebase menulis ulang hash commit, sehingga riwayat rekan setim tidak lagi cocok dengan milikmu.', 'Aturan emas'),
        h2('Aturan sederhana untuk tim'),
        ul([
          ['Rebase cabang pribadi sebelum membuka pull request agar mudah ditinjau.'],
          ['Merge (atau squash merge) saat pull request masuk ke main.'],
          ['Pakai ', c('--force-with-lease'), ', bukan ', c('--force'), ', agar tidak menimpa push orang lain.'],
        ]),
      ),
    },
    {
      title: 'RAG dalam satu sore: dari dokumen ke jawaban yang bisa dirujuk',
      category: cats['AI'],
      tags: T('rag', 'llm'),
      _status: 'draft',
      description: 'Membangun retrieval-augmented generation sederhana dengan PostgreSQL dan pgvector.',
      summary: 'Draf: RAG menempelkan potongan dokumen yang relevan ke prompt agar jawaban model berpijak pada sumber.',
      content: doc(p('Draf — kerangka: potong dokumen, buat embedding, simpan di pgvector, cari kemiripan, susun prompt dengan sitasi.')),
    },
    {
      title: 'Terminal yang enak dipakai: lima kebiasaan kecil yang menghemat waktu',
      category: cats['Tools'],
      tags: T(),
      publishedAt: new Date(Date.now() + 3 * 864e5).toISOString(),
      description: 'Riwayat pencarian, alias, dan navigasi direktori yang membuat terminal terasa ringan.',
      summary: 'Artikel terjadwal: muncul otomatis saat tanggal terbitnya tiba.',
      content: doc(p('Artikel ini terjadwal dan belum tampil di situs publik.')),
    },
  ]

  for (const art of articles) {
    const { _status = 'published', ...data } = art
    await payload.create({
      collection: 'articles',
      context: ctx,
      draft: _status === 'draft',
      data: { ...data, authors: [admin.id], _status },
    })
  }

  // ---------- Halaman & pengaturan ----------
  await payload.create({
    collection: 'pages',
    context: ctx,
    data: {
      title: 'Tentang',
      slug: 'tentang',
      _status: 'published',
      description: 'DibalikKode adalah publikasi teknologi independen berbahasa Indonesia tentang cerita, proses, dan teknologi.',
      content: doc(
        p('DibalikKode menulis tentang AI, programming, software, dan infrastruktur — dengan fokus pada ', b('cara kerja dan alasan'), ' di balik teknologi, bukan sekadar langkah-langkah.'),
        h2('Cara kami menulis'),
        ul([
          ['Setiap artikel dibuka dengan ringkasan yang langsung menjawab.'],
          ['Sumber rujukan dicantumkan di akhir artikel.'],
          ['Perubahan berarti dicatat di riwayat revisi, lengkap dengan tanggalnya.'],
        ]),
        p('Halaman ini contoh dari seed. Ganti isinya dari Ruang Redaksi → Halaman.'),
      ),
    },
  })

  await payload.updateGlobal({
    slug: 'site-settings',
    context: ctx,
    data: {
      siteName: 'DibalikKode',
      tagline: 'Cerita, Proses, dan Teknologi.',
      description: 'Eksplorasi AI, programming, software, dan cerita di balik teknologi yang kita gunakan setiap hari.',
      heroHeadline: 'Memahami teknologi, lebih dari sekadar menggunakannya.',
      allowAiCrawlers: true,
    },
  })

  await seedHomeExtras(payload)

  payload.logger.info('Seed selesai.')
  if (adminPassword) {
    payload.logger.info(`Login Ruang Redaksi: ${adminEmail} / ${adminPassword}  (ganti setelah masuk)`)
  }
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
