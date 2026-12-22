/**
 * Pelengkap beranda: ikon kategori, halaman Kontak/Kebijakan Privasi/Syarat & Ketentuan, Artikel Populer,
 * seri belajar, dan snippet harian. Aman dijalankan berulang: hanya mengisi yang masih kosong, tidak menimpa isian redaksi.
 */
import type { Payload } from 'payload'

import { b, doc, h2, p, ul } from './lexical'

const ctx = { disableRevalidate: true }

const ICONS: Record<string, string> = { ai: 'cpu', programming: 'code', software: 'layers', infrastruktur: 'server', tools: 'wrench' }

const SEED_NOTE = 'Halaman ini contoh dari seed dan belum ditinjau secara hukum. Sesuaikan isinya dari Ruang Redaksi → Halaman sebelum situs diluncurkan.'

const PAGES = [
  {
    title: 'Kontak',
    slug: 'kontak',
    description: 'Cara menghubungi redaksi DibalikKode untuk koreksi, usulan topik, atau kolaborasi tulisan.',
    content: doc(
      p('Punya koreksi, usulan topik, atau ingin menulis bersama DibalikKode? Kami membaca setiap pesan.'),
      h2('Cara menghubungi'),
      ul([
        ['Email redaksi: ', b('isi alamat email redaksi di sini')],
        ['Koreksi artikel: sebutkan judul artikel dan bagian yang perlu diperbaiki.'],
      ]),
      p('Halaman ini contoh dari seed. Ganti alamat dan isinya dari Ruang Redaksi → Halaman.'),
    ),
  },
  {
    title: 'Kebijakan Privasi',
    slug: 'kebijakan-privasi',
    description: 'Data apa yang dikumpulkan DibalikKode, untuk apa, dan cara meminta penghapusannya.',
    content: doc(
      p('Kebijakan ini menjelaskan data apa yang dikumpulkan DibalikKode dan untuk apa.'),
      h2('Data yang kami simpan'),
      ul([
        ['Alamat email, hanya bila kamu mendaftar newsletter. Dipakai untuk mengirim artikel terbaru, tidak dijual atau dibagikan.'],
        ['Pilihan tema terang/gelap, disimpan di peramban kamu sendiri dan tidak dikirim ke server.'],
      ]),
      h2('Yang tidak kami lakukan'),
      p('Situs ini tidak memasang iklan atau pelacak pihak ketiga.'),
      h2('Menghapus data'),
      p('Ingin email kamu dihapus dari daftar newsletter? Hubungi redaksi lewat halaman Kontak.'),
      p(SEED_NOTE),
    ),
  },
  {
    title: 'Syarat & Ketentuan',
    slug: 'syarat-ketentuan',
    description: 'Ketentuan penggunaan konten dan kode dari artikel DibalikKode.',
    content: doc(
      p('Dengan membaca DibalikKode, kamu menyetujui ketentuan singkat berikut.'),
      h2('Penggunaan konten'),
      p('Artikel boleh dikutip sebagian dengan menyebut DibalikKode dan menautkan artikel aslinya. Potongan kode di dalam artikel boleh dipakai di proyekmu sendiri.'),
      h2('Tanpa jaminan'),
      p('Kami berusaha akurat, tetapi teknologi berubah cepat. Uji dulu perintah dan konfigurasi di lingkungan percobaan sebelum dipakai di produksi.'),
      p(SEED_NOTE),
    ),
  },
]

const SNIPPETS = [
  {
    title: 'Cari proses yang memakai port tertentu',
    language: 'bash',
    code: 'lsof -i :3000\n\n# Linux tanpa lsof:\nss -ltnp | grep :3000',
    note: 'Berguna saat server gagal menyala karena "address already in use". Kolom PID menunjukkan proses yang perlu dihentikan.',
  },
  {
    title: 'Lihat ukuran tiap layer image Docker',
    language: 'bash',
    code: 'docker history --human \\\n  --format "{{.Size}}\\t{{.CreatedBy}}" \\\n  nama-image | head -15',
    note: 'Layer terbesar biasanya berasal dari instalasi dependensi. Kalau letaknya setelah COPY seluruh kode, cache-nya sering hilang.',
    articleSlug: 'kenapa-build-docker-kamu-lambat-urutan-layer-dan-cache',
  },
  {
    title: 'Lima query paling lambat di PostgreSQL',
    language: 'sql',
    code: 'SELECT round(mean_exec_time) AS ms_rata,\n       calls,\n       left(query, 80) AS query\nFROM pg_stat_statements\nORDER BY mean_exec_time DESC\nLIMIT 5;',
    note: 'Butuh ekstensi pg_stat_statements aktif. Mulai optimasi dari query yang lambat dan sering dipanggil, bukan yang paling lambat sekali jalan.',
    articleSlug: 'membaca-explain-analyze-di-postgresql-tanpa-pusing',
  },
  {
    title: 'Batalkan commit terakhir tanpa kehilangan perubahan',
    language: 'bash',
    code: 'git reset --soft HEAD~1',
    note: 'Perubahan kembali ke staging area. Jangan dipakai untuk commit yang sudah di-push ke branch bersama.',
  },
] as const

const SERIES = {
  title: 'Performa tanpa tebak-tebakan',
  description: 'Contoh seri dari seed: membaca angka yang sebenarnya sebelum mengoptimasi, mulai dari database sampai build container.',
  icon: 'database' as const,
  parts: ['membaca-explain-analyze-di-postgresql-tanpa-pusing', 'kenapa-build-docker-kamu-lambat-urutan-layer-dan-cache'],
}

const TERMS: { term: string; aliases?: string[]; short: string; related?: string[] }[] = [
  {
    term: 'Index',
    aliases: ['indeks'],
    short: 'Struktur tambahan di database yang mempercepat pencarian baris, mirip daftar isi buku. Membuat baca lebih cepat, tetapi setiap tulis sedikit lebih lambat.',
    related: ['membaca-explain-analyze-di-postgresql-tanpa-pusing'],
  },
  {
    term: 'EXPLAIN ANALYZE',
    short: 'Perintah PostgreSQL yang menjalankan query lalu menampilkan rencana eksekusinya beserta waktu dan jumlah baris sebenarnya di setiap langkah.',
    related: ['membaca-explain-analyze-di-postgresql-tanpa-pusing'],
  },
  {
    term: 'Seq Scan',
    aliases: ['sequential scan'],
    short: 'Membaca seluruh baris tabel dari awal sampai akhir. Wajar untuk tabel kecil, mahal untuk tabel besar yang hanya butuh sedikit baris.',
    related: ['membaca-explain-analyze-di-postgresql-tanpa-pusing'],
  },
  {
    term: 'Dockerfile',
    short: 'Berkas berisi instruksi langkah demi langkah untuk membangun image Docker: dari image dasar, berkas yang disalin, sampai perintah yang dijalankan.',
    related: ['kenapa-build-docker-kamu-lambat-urutan-layer-dan-cache'],
  },
  {
    term: 'Layer',
    aliases: ['layer image'],
    short: 'Lapisan perubahan berkas yang dihasilkan setiap instruksi di Dockerfile. Layer yang tidak berubah dipakai ulang dari cache pada build berikutnya.',
    related: ['kenapa-build-docker-kamu-lambat-urutan-layer-dan-cache'],
  },
  {
    term: 'LLM',
    aliases: ['large language model', 'model bahasa besar'],
    short: 'Model AI yang dilatih pada teks dalam jumlah sangat besar untuk menebak potongan teks berikutnya. Dasar dari asisten seperti ChatGPT dan Claude.',
    related: ['apa-yang-sebenarnya-terjadi-saat-kamu-mengirim-prompt-ke-model-bahasa'],
  },
  {
    term: 'Token',
    short: 'Potongan teks (kata, sebagian kata, atau tanda baca) yang menjadi satuan input dan output model bahasa. Panjang konteks dan biaya API dihitung dalam token.',
    related: ['apa-yang-sebenarnya-terjadi-saat-kamu-mengirim-prompt-ke-model-bahasa'],
  },
  {
    term: 'Embedding',
    aliases: ['vektor embedding'],
    short: 'Representasi teks sebagai deretan angka (vektor) sehingga teks dengan makna mirip berada berdekatan. Dipakai untuk pencarian berdasarkan makna.',
  },
  {
    term: 'RAG',
    aliases: ['retrieval-augmented generation'],
    short: 'Teknik memberi model bahasa potongan dokumen yang relevan sebelum menjawab, supaya jawabannya merujuk sumber dan tidak mengarang.',
  },
  {
    term: 'Rebase',
    short: 'Perintah Git yang memindahkan deretan commit ke atas basis baru sehingga riwayat terlihat lurus. Hash commit ikut berubah.',
    related: ['git-rebase-atau-merge-pilih-berdasarkan-riwayat-yang-ingin-kamu-ceritakan'],
  },
]

const LEVELS: Record<string, 'pemula' | 'menengah' | 'lanjut'> = {
  'apa-yang-sebenarnya-terjadi-saat-kamu-mengirim-prompt-ke-model-bahasa': 'pemula',
  'membaca-explain-analyze-di-postgresql-tanpa-pusing': 'menengah',
  'kenapa-build-docker-kamu-lambat-urutan-layer-dan-cache': 'menengah',
  'git-rebase-atau-merge-pilih-berdasarkan-riwayat-yang-ingin-kamu-ceritakan': 'pemula',
  'terminal-yang-enak-dipakai-lima-kebiasaan-kecil-yang-menghemat-waktu': 'pemula',
}

const findArticle = async (payload: Payload, slug: string) =>
  (await payload.find({ collection: 'articles', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0]

export async function seedHomeExtras(payload: Payload) {
  const { docs: categories } = await payload.find({ collection: 'categories', limit: 100, depth: 0 })
  for (const c of categories) {
    const icon = ICONS[c.slug ?? '']
    if (icon && (!c.icon || c.icon === 'folder')) {
      await payload.update({ collection: 'categories', id: c.id, context: ctx, data: { icon: icon as never } })
    }
  }

  for (const page of PAGES) {
    const exists = await payload.count({ collection: 'pages', where: { slug: { equals: page.slug } } })
    if (exists.totalDocs === 0) {
      await payload.create({ collection: 'pages', context: ctx, data: { ...page, _status: 'published' } })
      payload.logger.info(`Halaman contoh dibuat: /${page.slug}`)
    }
  }

  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  if (!settings.popular?.length) {
    const { docs } = await payload.find({
      collection: 'articles',
      where: {
        and: [
          { _status: { equals: 'published' } },
          { publishedAt: { less_than_equal: new Date().toISOString() } },
          { featured: { not_equals: true } },
        ],
      },
      sort: '-publishedAt',
      limit: 3,
      depth: 0,
    })
    if (docs.length) {
      await payload.updateGlobal({ slug: 'site-settings', context: ctx, data: { popular: docs.map((d) => d.id) } })
      payload.logger.info('Artikel Populer diisi contoh (3 artikel terbaru). Atur di Pengaturan Situs → Beranda.')
    }
  }

  if ((await payload.count({ collection: 'series' })).totalDocs === 0) {
    const series = await payload.create({
      collection: 'series',
      context: ctx,
      data: { title: SERIES.title, description: SERIES.description, icon: SERIES.icon, order: 1 },
    })
    for (const [i, slug] of SERIES.parts.entries()) {
      const article = await findArticle(payload, slug)
      if (article && !article.series) {
        await payload.update({
          collection: 'articles',
          id: article.id,
          context: ctx,
          data: { series: series.id, seriesOrder: i + 1, _status: 'published' },
        })
      }
    }
    payload.logger.info(`Seri contoh dibuat: /seri/${series.slug}`)
  }

  if ((await payload.count({ collection: 'snippets' })).totalDocs === 0) {
    for (const { articleSlug, ...snippet } of SNIPPETS.map((s) => ({ articleSlug: undefined as string | undefined, ...s }))) {
      const article = articleSlug ? await findArticle(payload, articleSlug) : undefined
      await payload.create({ collection: 'snippets', context: ctx, data: { ...snippet, article: article?.id } })
    }
    payload.logger.info(`${SNIPPETS.length} snippet contoh dibuat.`)
  }

  if ((await payload.count({ collection: 'terms' })).totalDocs === 0) {
    for (const t of TERMS) {
      const related = (await Promise.all((t.related ?? []).map((slug) => findArticle(payload, slug)))).filter(Boolean).map((a) => a!.id)
      await payload.create({ collection: 'terms', context: ctx, data: { term: t.term, aliases: t.aliases, short: t.short, related } })
    }
    payload.logger.info(`${TERMS.length} istilah glosarium contoh dibuat.`)
  }

  // Level kesulitan untuk artikel contoh. Artikel yang punya draf belum terbit dilewati agar draf itu tidak tergeser.
  for (const [slug, level] of Object.entries(LEVELS)) {
    const published = await findArticle(payload, slug)
    if (!published || published.level || published._status !== 'published') continue
    const latest = await payload.findByID({ collection: 'articles', id: published.id, draft: true, depth: 0 })
    if (latest._status === 'draft') {
      payload.logger.info(`Level dilewati untuk "${published.title}" karena ada draf yang belum terbit.`)
      continue
    }
    await payload.update({ collection: 'articles', id: published.id, context: ctx, data: { level, _status: 'published' } })
  }
}
