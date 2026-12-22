import Image from 'next/image'

import { getAd, type AdPlace } from '@/lib/ads'

import { AdSense } from './AdSense'

const VARIANT: Record<AdPlace, string> = {
  articleMiddle: 'inline',
  articleEnd: 'inline',
  homeAside: 'aside',
  listFeed: 'tile',
}

/**
 * Slot iklan di posisi tetap. Selalu berlabel "Iklan" dan terpisah dari isi; tanpa isian, tidak merender apa pun.
 * Di luar produksi unit AdSense diganti kotak penanda karena Google tidak menayangkan iklan ke localhost.
 */
export async function AdSlot({ place }: { place: AdPlace }) {
  const ad = await getAd(place)
  if (!ad) return null
  const variant = VARIANT[place]

  return (
    <aside className={`ad ad--${variant}`} aria-label="Iklan">
      <p className="ad__label">{ad.kind === 'sponsor' ? `Iklan · ${ad.name}` : 'Iklan'}</p>
      {ad.kind === 'adsense' ? (
        process.env.NODE_ENV === 'production' ? (
          <div className="ad__unit">
            <AdSense client={ad.client} slot={ad.slot} />
          </div>
        ) : (
          <div className="ad__unit">
            <div className="ad__ins ad__dev">AdSense unit {ad.slot}. Iklan asli hanya tampil di situs produksi.</div>
          </div>
        )
      ) : (
        <a className="ad__sponsor" href={ad.url} target="_blank" rel="sponsored noopener">
          {ad.image && (
            <Image
              className="ad__img"
              src={ad.image.url}
              alt={ad.image.alt}
              width={ad.image.width}
              height={ad.image.height}
              sizes={variant === 'inline' ? '(max-width: 760px) 100vw, 240px' : '(max-width: 760px) 100vw, 360px'}
            />
          )}
          <span className="ad__body">
            <strong>{ad.name}</strong>
            {ad.text && <span>{ad.text}</span>}
          </span>
        </a>
      )}
    </aside>
  )
}
