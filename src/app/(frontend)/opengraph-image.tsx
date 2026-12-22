import { getSettings } from '@/lib/data'
import { OG_SIZE, renderOg } from '@/lib/og'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'DibalikKode — Cerita, Proses, dan Teknologi'
export const revalidate = 600

export default async function Image() {
  const s = await getSettings()
  return renderOg({ title: s.heroHeadline ?? 'DibalikKode', footer: s.tagline ?? undefined })
}
