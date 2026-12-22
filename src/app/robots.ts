import type { MetadataRoute } from 'next'

import { getSettings } from '@/lib/data'
import { AI_CRAWLERS, absoluteUrl } from '@/lib/site'

export const revalidate = 600

export default async function robots(): Promise<MetadataRoute.Robots> {
  const s = await getSettings()
  const disallow = ['/admin', '/api/', '/pratinjau', '/cari']
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow },
      // GEO: crawler AI diizinkan atau diblokir dari Pengaturan Situs.
      s.allowAiCrawlers === false
        ? { userAgent: AI_CRAWLERS, disallow: '/' }
        : { userAgent: AI_CRAWLERS, allow: ['/', '/llms.txt', '/llms-full.txt'], disallow },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
