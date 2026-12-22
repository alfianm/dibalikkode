import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ImageResponse } from 'next/og'

export const OG_SIZE = { width: 1200, height: 630 }

const fontDir = path.join(process.cwd(), 'node_modules/@fontsource')

const loadFonts = async () => {
  const [bold, regular] = await Promise.all([
    readFile(path.join(fontDir, 'plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff')),
    readFile(path.join(fontDir, 'inter/files/inter-latin-400-normal.woff')),
  ])
  return [
    { name: 'Jakarta', data: bold, weight: 700 as const, style: 'normal' as const },
    { name: 'Inter', data: regular, weight: 400 as const, style: 'normal' as const },
  ]
}

/** Kartu media sosial: judul di antara kurung kode, sama dengan bingkai sorotan beranda. */
export async function renderOg({ title, kicker, footer }: { title: string; kicker?: string; footer?: string }) {
  const size = title.length > 80 ? 54 : title.length > 50 ? 64 : 76
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#1a1917', position: 'relative', fontFamily: 'Inter' }}>
        <svg width="260" height="390" viewBox="0 0 200 300" style={{ position: 'absolute', left: -96, top: 120 }}>
          <polyline points="150,40 46,150 130,262" fill="none" stroke="#f2f1ec" strokeWidth="64" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <svg width="260" height="390" viewBox="0 0 200 300" style={{ position: 'absolute', right: -96, top: 150 }}>
          <polyline points="66,52 150,140 48,262" fill="none" stroke="#1c5bf0" strokeWidth="64" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '72px 170px', width: '100%' }}>
          <div style={{ display: 'flex', color: '#a5c0ff', fontSize: 28, letterSpacing: 1 }}>{kicker ?? 'DibalikKode'}</div>
          <div style={{ display: 'flex', color: '#FFFFFF', fontFamily: 'Jakarta', fontSize: size, lineHeight: 1.1, letterSpacing: -1.5 }}>
            {title}
          </div>
          <div style={{ display: 'flex', color: '#a19d94', fontSize: 26 }}>{footer ?? 'Cerita, Proses, dan Teknologi.'}</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await loadFonts() },
  )
}
