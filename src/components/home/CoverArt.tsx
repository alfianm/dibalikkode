import { CategoryIcon } from '@/components/site/CategoryIcon'
import { ChevronLeft, ChevronRight } from '@/components/site/Chevrons'

/** Cadangan bila urutan kategori tidak ada: hash kecil yang stabil. */
const hash = (s: string) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)

/**
 * Sampul pengganti untuk artikel tanpa gambar: kurung "< >" dari logo dengan komposisi per kategori
 * (berpasangan, terpotong di tepi, kecil di pojok, atau hanya satu sisi). Begitu sampul diunggah, gambar aslinya yang tampil.
 */
export function CoverArt({
  seed,
  icon,
  order,
  size = 'md',
}: {
  seed: string
  icon?: string | null
  /** Urutan kategori: kategori bersebelahan dijamin mendapat komposisi berbeda. */
  order?: number | null
  size?: 'sm' | 'md'
}) {
  const variant = (order != null ? Math.abs(Math.round(order)) : hash(seed)) % 4
  return (
    <div className={`cover-art cover-art--${size} cover-art--v${variant}`} aria-hidden>
      <ChevronLeft className="cover-art__l" />
      <ChevronRight className="cover-art__r" />
      {size === 'md' && (
        <span className="cover-art__icon">
          <CategoryIcon icon={icon} />
        </span>
      )}
    </div>
  )
}
