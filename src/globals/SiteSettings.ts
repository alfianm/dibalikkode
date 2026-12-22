import type { GlobalConfig } from 'payload'

import { isAdmin } from '@/access/roles'
import { revalidateGlobal } from '@/hooks/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Pengaturan Situs',
  admin: { group: 'Pengaturan' },
  access: { read: () => true, update: isAdmin },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Identitas',
          fields: [
            { name: 'siteName', label: 'Nama situs', type: 'text', defaultValue: 'DibalikKode', required: true },
            { name: 'tagline', label: 'Tagline', type: 'text', defaultValue: 'Cerita, Proses, dan Teknologi.' },
            {
              name: 'description',
              label: 'Deskripsi situs',
              type: 'textarea',
              defaultValue:
                'Eksplorasi AI, programming, software, dan cerita di balik teknologi yang kita gunakan setiap hari.',
            },
            {
              name: 'heroHeadline',
              label: 'Judul beranda',
              type: 'text',
              defaultValue: 'Memahami teknologi, lebih dari sekadar menggunakannya.',
            },
            {
              name: 'aboutBlurb',
              label: 'Teks kartu "Tentang" di beranda',
              type: 'textarea',
              defaultValue: 'Ikuti perjalanan kami dalam membahas teknologi dari balik layar.',
            },
            {
              name: 'social',
              label: 'Media sosial',
              type: 'array',
              admin: {
                description:
                  'Tampil sebagai ikon di footer. Ikon dikenali dari alamatnya: YouTube, GitHub, LinkedIn, X/Twitter, Instagram; lainnya memakai ikon umum.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true, admin: { width: '35%' } },
                    { name: 'url', type: 'text', required: true, admin: { width: '65%' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Beranda',
          fields: [
            {
              name: 'popularMode',
              label: 'Sumber "Artikel Populer"',
              type: 'radio',
              defaultValue: 'otomatis',
              options: [
                { value: 'otomatis', label: 'Otomatis: paling banyak dibaca 30 hari terakhir' },
                { value: 'manual', label: 'Manual: pilihan di bawah' },
              ],
              admin: { description: 'Mode otomatis memakai pilihan manual selama belum ada data kunjungan.' },
            },
            {
              name: 'popular',
              label: 'Artikel populer',
              type: 'relationship',
              relationTo: 'articles',
              hasMany: true,
              maxRows: 5,
              admin: {
                description:
                  'Dipakai pada mode manual (dan cadangan mode otomatis), sesuai urutan di sini. Kosong = bagian ini disembunyikan.',
              },
            },
          ],
        },
        {
          label: 'Komentar',
          description:
            'Komentar memakai Giscus (diskusi GitHub, gratis, tanpa iklan). Aktifkan Discussions di repositori publik, pasang aplikasi giscus, lalu salin nilai dari giscus.app ke sini. Kosong = komentar tidak ditampilkan.',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'giscusRepo', label: 'Repositori (pemilik/nama)', type: 'text', admin: { width: '50%', placeholder: 'dibalikkode/diskusi' } },
                { name: 'giscusRepoId', label: 'Repository ID', type: 'text', admin: { width: '50%', placeholder: 'R_kgDO…' } },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'giscusCategory', label: 'Kategori diskusi', type: 'text', admin: { width: '50%', placeholder: 'Komentar' } },
                { name: 'giscusCategoryId', label: 'Category ID', type: 'text', admin: { width: '50%', placeholder: 'DIC_kwDO…' } },
              ],
            },
          ],
        },
        {
          label: 'Mesin pencari & AI',
          fields: [
            {
              name: 'allowAiCrawlers',
              label: 'Izinkan crawler AI (GPTBot, ClaudeBot, PerplexityBot, Google-Extended)',
              type: 'checkbox',
              defaultValue: true,
              admin: {
                description:
                  'Aktif = artikel bisa dibaca dan dikutip mesin jawaban AI (GEO). Nonaktif = robots.txt memblokir crawler tersebut.',
              },
            },
            {
              name: 'llmsIntro',
              label: 'Pengantar llms.txt',
              type: 'textarea',
              admin: { description: 'Paragraf pembuka di /llms.txt yang menjelaskan situs ini kepada model bahasa.' },
            },
          ],
        },
      ],
    },
  ],
}
