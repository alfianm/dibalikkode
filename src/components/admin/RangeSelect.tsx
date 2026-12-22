'use client'

import { usePathname, useRouter } from 'next/navigation'

import { CalendarIcon } from './AdminIcons'

/** Pemilih rentang di kepala dashboard; menyamakan semua kartu dan grafik lewat ?rentang=. */
export function RangeSelect({ value }: { value: number }) {
  const router = useRouter()
  const pathname = usePathname()
  return (
    <label className="dk-range">
      <CalendarIcon />
      <span className="sr-only">Rentang waktu</span>
      <select value={value} onChange={(e) => router.push(`${pathname}?rentang=${e.target.value}`, { scroll: false })}>
        <option value={7}>7 hari terakhir</option>
        <option value={30}>30 hari terakhir</option>
        <option value={90}>90 hari terakhir</option>
      </select>
    </label>
  )
}
