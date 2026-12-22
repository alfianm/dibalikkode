import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { id } from '@payloadcms/translations/languages/id'
import { en } from '@payloadcms/translations/languages/en'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { ArticleFeedback } from './collections/ArticleFeedback'
import { Articles } from './collections/Articles'
import { ArticleViews } from './collections/ArticleViews'
import { Media } from './collections/Media'
import { NewsletterIssues } from './collections/NewsletterIssues'
import { Pages } from './collections/Pages'
import { Series } from './collections/Series'
import { Snippets } from './collections/Snippets'
import { Subscribers } from './collections/Subscribers'
import { Terms } from './collections/Terms'
import { Categories, Tags } from './collections/Taxonomies'
import { Users } from './collections/Users'
import { articleEditor } from './fields/editor'
import { Ads } from './globals/Ads'
import { SiteSettings } from './globals/SiteSettings'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  // Di dev dibiarkan kosong agar admin memanggil API secara relatif ke host yang sedang dibuka
  // (localhost, 127.0.0.1, atau IP jaringan) dan cookie login ikut terkirim.
  serverURL: process.env.NODE_ENV === 'production' ? process.env.NEXT_PUBLIC_SERVER_URL || '' : '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' · Ruang Redaksi DibalikKode',
      icons: [{ rel: 'icon', type: 'image/png', url: '/brand/favicon-512.png' }],
      robots: 'noindex, nofollow',
    },
    dateFormat: 'd MMM yyyy, HH:mm',
    avatar: { Component: '@/components/admin/UserAvatar#AccountAvatar' },
    // Kerangka Ruang Redaksi ditulis sendiri: sidebar, pencarian Ctrl+K, notifikasi, dashboard, dan halaman wawasan.
    // Halaman daftar & form edit tetap bawaan Payload (draf, versi, pratinjau), diberi tema di custom.scss.
    components: {
      graphics: {
        Logo: '@/components/admin/Graphics#Logo',
        Icon: '@/components/admin/Graphics#Icon',
      },
      Nav: '@/components/admin/Nav#Nav',
      actions: ['@/components/admin/Search#Search', '@/components/admin/Notifications#Notifications'],
      views: {
        dashboard: { Component: '@/components/admin/views/Dashboard#Dashboard' },
        analytics: { Component: '@/components/admin/views/Analytics#Analytics', path: '/analytics', meta: { title: 'Analytics' } },
        seo: { Component: '@/components/admin/views/Seo#Seo', path: '/seo', meta: { title: 'Optimasi SEO' } },
        laporan: { Component: '@/components/admin/views/Laporan#Laporan', path: '/laporan', meta: { title: 'Laporan' } },
        komentar: { Component: '@/components/admin/views/Komentar#Komentar', path: '/komentar', meta: { title: 'Komentar' } },
        aktivitas: { Component: '@/components/admin/views/Aktivitas#Aktivitas', path: '/aktivitas', meta: { title: 'Aktivitas' } },
        newsletter: { Component: '@/components/admin/views/Newsletter#Newsletter', path: '/newsletter', meta: { title: 'Newsletter' } },
      },
    },
  },
  i18n: {
    supportedLanguages: { id, en },
    fallbackLanguage: 'id',
  },
  collections: [Articles, Series, Categories, Tags, Terms, Snippets, Pages, Media, Subscribers, NewsletterIssues, ArticleFeedback, Users, ArticleViews],
  globals: [SiteSettings, Ads],
  editor: articleEditor,
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Di produksi skema hanya berubah lewat migrasi. Migrasi dijalankan saat server mulai,
    // bukan saat `next build` (worker build paralel akan menjalankannya bersamaan dan bentrok).
    prodMigrations: process.env.NEXT_PHASE === 'phase-production-build' ? undefined : migrations,
  }),
  // Email (newsletter, reset kata sandi) lewat SMTP: Resend, Brevo, Mailchimp Transactional, Gmail, dsb.
  // Tanpa SMTP_HOST, Payload hanya mencetak email ke log dan pengiriman newsletter dinonaktifkan.
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: process.env.EMAIL_FROM || 'redaksi@localhost',
        defaultFromName: process.env.EMAIL_FROM_NAME || 'DibalikKode',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: process.env.SMTP_PORT === '465',
          auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
        },
      })
    : undefined,
  sharp,
  graphQL: { disable: true },
  telemetry: false,
})
