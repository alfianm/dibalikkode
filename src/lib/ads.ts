import 'server-only'

import { cache } from 'react'

import { getPayloadClient } from '@/lib/data'
import { mediaUrl } from '@/lib/site'
import type { Ad, Media } from '@/payload-types'

export type AdPlace = 'articleMiddle' | 'articleEnd' | 'homeAside' | 'listFeed'

export type AdContent =
  | { kind: 'adsense'; client: string; slot: string }
  | { kind: 'sponsor'; name: string; url: string; text?: string; image?: { url: string; width: number; height: number; alt: string } }

const getAdsGlobal = cache(async (): Promise<Ad | null> => {
  try {
    const payload = await getPayloadClient()
    return await payload.findGlobal({ slug: 'ads', depth: 1 })
  } catch (err) {
    // Iklan tidak boleh menggagalkan halaman (misalnya build tanpa database).
    console.warn('[iklan] pengaturan tidak terbaca:', (err as Error).message)
    return null
  }
})

/** Isi satu slot, atau null bila iklan dimatikan, slot kosong, atau isiannya belum lengkap. */
export const getAd = cache(async (place: AdPlace): Promise<AdContent | null> => {
  const ads = await getAdsGlobal()
  const s = ads?.enabled ? ads[place] : null
  if (!s) return null
  if (s.type === 'adsense') {
    return ads?.adsenseClient && s.adsenseSlot ? { kind: 'adsense', client: ads.adsenseClient, slot: s.adsenseSlot } : null
  }
  if (s.type === 'sponsor' && s.sponsorUrl) {
    const img = typeof s.sponsorImage === 'object' ? (s.sponsorImage as Media | null) : null
    const name = s.sponsorName || s.sponsorUrl.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]
    if (!img?.url && !s.sponsorText) return null
    return {
      kind: 'sponsor',
      name,
      url: s.sponsorUrl,
      text: s.sponsorText || undefined,
      image: img?.url ? { url: mediaUrl(img.url), width: img.width ?? 600, height: img.height ?? 500, alt: img.alt || name } : undefined,
    }
  }
  return null
})

/** Isi /ads.txt: baris Google dari ID penayang plus baris tambahan dari Ruang Redaksi. */
export const getAdsTxt = async () => {
  const ads = await getAdsGlobal()
  const lines: string[] = []
  if (ads?.adsenseClient) lines.push(`google.com, ${ads.adsenseClient.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0`)
  for (const l of (ads?.adsTxt ?? '').split('\n')) if (l.trim()) lines.push(l.trim())
  return lines
}
