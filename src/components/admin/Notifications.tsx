import type { Payload } from 'payload'

import { getActivity } from '@/lib/admin-data'

import { NotificationsMenu } from './NotificationsMenu'

/** Lonceng notifikasi: aktivitas terbaru situs. Titik merah = ada yang baru sejak terakhir dibuka. */
export async function Notifications({ payload }: { payload: Payload }) {
  const items = await getActivity(payload, 8).catch(() => [])
  return <NotificationsMenu items={items} />
}
