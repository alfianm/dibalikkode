/*
 * Kurung kode raksasa yang membingkai artikel sorotan beranda.
 * Geometrinya mengikuti ikon logo: "<" simetris, ">" lebih rendah dengan lengan bawah lebih panjang.
 */
export const ChevronLeft = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 200 300" aria-hidden focusable="false">
    <polyline
      points="150,40 46,150 130,262"
      fill="none"
      stroke="currentColor"
      strokeWidth="64"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const ChevronRight = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 200 300" aria-hidden focusable="false">
    <polyline
      points="66,52 150,140 48,262"
      fill="none"
      stroke="currentColor"
      strokeWidth="64"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)
