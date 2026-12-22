import Link from 'next/link'

import { RANGES, type Range } from '@/lib/admin-data'

/** Pilihan rentang 7/30/90 hari sebagai tautan (?rentang=), jadi bisa dibagikan dan dibuka ulang. */
export function RangeTabs({ value, base }: { value: Range; base: string }) {
  return (
    <div className="dk-tabs" role="group" aria-label="Rentang waktu">
      {RANGES.map((r) => (
        <Link key={r} href={`${base}?rentang=${r}`} className="dk-tabs__item" aria-current={r === value ? 'true' : undefined} scroll={false}>
          {r} Hari
        </Link>
      ))}
    </div>
  )
}
