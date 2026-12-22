import Link from 'next/link'

import { LEVELS } from '@/lib/data'

/** Saring arsip menurut level kesulitan. */
export function LevelLinks({ current }: { current?: string }) {
  return (
    <nav className="level-links" aria-label="Level kesulitan">
      <span>Level:</span>
      <Link href="/artikel" aria-current={current ? undefined : 'page'}>
        Semua
      </Link>
      {LEVELS.map((l) => (
        <Link key={l.value} href={`/artikel/level/${l.value}`} aria-current={current === l.value ? 'page' : undefined}>
          {l.label}
        </Link>
      ))}
    </nav>
  )
}
