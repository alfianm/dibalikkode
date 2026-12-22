export const SITE_URL = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')

export const absoluteUrl = (path = '/') => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`)

/**
 * URL media Payload → path relatif. Di produksi Payload memberi URL absolut (serverURL + /api/media/...),
 * padahal pengoptimal gambar Next hanya mengizinkan path lokal /api/media/file/**.
 */
export const mediaUrl = (u?: string | null) => {
  if (!u) return ''
  if (u.startsWith('/')) return u
  try {
    const x = new URL(u)
    if (x.pathname.startsWith('/api/media/')) return x.pathname + x.search
  } catch {
    // Bukan URL valid: kembalikan apa adanya.
  }
  return u
}

export const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
]

const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })

const mediumFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' })

/** 5 Nov 2026 — untuk kartu artikel. */
export const formatMediumDate = (iso?: string | null) => (iso ? mediumFmt.format(new Date(iso)).replace('.', '') : '')

export const formatDate = (iso?: string | null) => (iso ? dateFmt.format(new Date(iso)) : '')


const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' })

/** Tanggal kalender WIB dalam format YYYY-MM-DD (kunci harian kunjungan & snippet). */
export const jakartaDay = (d = new Date()) => dayFmt.format(d)

const countFmt = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 })

/** 1,2 rb · 15 rb · 1,3 jt */
export const formatCount = (n: number) => countFmt.format(n)

export const isoDate = (iso?: string | null) => (iso ? new Date(iso).toISOString().slice(0, 10) : '')
