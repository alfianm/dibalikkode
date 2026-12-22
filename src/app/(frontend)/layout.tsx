import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import React from 'react'

import { JsonLd } from '@/components/site/Bits'
import { SiteFooter, SiteHeader } from '@/components/site/Chrome'
import { themeScript } from '@/components/site/ThemeToggle'
import { getSettings } from '@/lib/data'
import { SITE_URL, absoluteUrl } from '@/lib/site'

import './globals.css'

/* Font di-host sendiri dari @fontsource: tanpa request ke pihak ketiga, dipreload, dengan fallback yang disesuaikan ukurannya. */
const jakarta = localFont({
  src: '../../../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2',
  variable: '--font-jakarta',
  weight: '200 800',
  display: 'swap',
  fallback: ['system-ui', 'Segoe UI', 'Arial'],
})

const inter = localFont({
  src: [
    { path: '../../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', style: 'normal' },
    { path: '../../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-italic.woff2', style: 'italic' },
  ],
  variable: '--font-inter',
  weight: '100 900',
  display: 'swap',
  fallback: ['system-ui', 'Segoe UI', 'Arial'],
})

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${s.siteName} — ${s.tagline}`, template: `%s · ${s.siteName}` },
    description: s.description ?? undefined,
    applicationName: s.siteName,
    alternates: {
      types: { 'application/rss+xml': [{ url: '/rss.xml', title: `${s.siteName} — RSS` }] },
    },
    openGraph: {
      type: 'website',
      locale: 'id_ID',
      siteName: s.siteName,
    },
    twitter: { card: 'summary_large_image' },
    robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    formatDetection: { telephone: false },
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#1d1c1a' },
  ],
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings()
  const orgLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: s.siteName,
        url: SITE_URL,
        slogan: s.tagline,
        logo: { '@type': 'ImageObject', url: absoluteUrl('/brand/favicon-512.png'), width: 512, height: 512 },
        sameAs: (s.social ?? []).map((x) => x.url),
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: s.siteName,
        description: s.description,
        inLanguage: 'id-ID',
        publisher: { '@id': `${SITE_URL}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/cari?q={search_term_string}` },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  }

  return (
    <html lang="id" className={`${jakarta.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <JsonLd data={orgLd} />
      </head>
      <body>
        <a className="skip-link" href="#konten">
          Langsung ke konten
        </a>
        <SiteHeader />
        <main id="konten">{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}
