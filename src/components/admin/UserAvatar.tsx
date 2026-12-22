/* eslint-disable @next/next/no-img-element */
import type { Payload } from 'payload'

import type { Media, User } from '@/payload-types'

import { initials } from './initials'

export async function avatarUrl(payload: Payload, user: Pick<User, 'avatar'> | null | undefined) {
  const a = user?.avatar
  if (!a) return null
  const media = typeof a === 'object' ? (a as Media) : ((await payload.findByID({ collection: 'media', id: a, depth: 0, disableErrors: true })) as Media | null)
  return media?.sizes?.card?.url || media?.url || null
}


/** Foto profil atau inisial; dipakai di sidebar, header, dan sebagai avatar akun Payload. */
export function AvatarImage({ url, name, size = 40 }: { url: string | null; name?: string | null; size?: number }) {
  return url ? (
    <img className="dk-avatar" src={url} alt="" width={size} height={size} style={{ width: size, height: size }} />
  ) : (
    <span className="dk-avatar dk-avatar--initial" style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }} aria-hidden>
      {initials(name)}
    </span>
  )
}

/** Avatar akun di header Payload (admin.avatar). */
export async function AccountAvatar({ payload, user }: { payload: Payload; user?: User | null }) {
  return <AvatarImage url={await avatarUrl(payload, user)} name={user?.name} size={42} />
}
