import type { Activity } from '@/lib/admin-data'

import { FileTextIcon, PenIcon, SendIcon, UserPlusIcon } from './AdminIcons'

const MAP = { terbit: FileTextIcon, draf: PenIcon, pelanggan: SendIcon, pengguna: UserPlusIcon }

export function ActivityIcon({ kind }: { kind: Activity['kind'] }) {
  const Icon = MAP[kind]
  return (
    <span className={`dk-act-icon dk-act-icon--${kind}`} aria-hidden>
      <Icon />
    </span>
  )
}
