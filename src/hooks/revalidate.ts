import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/**
 * Situs ini kecil dan jarang terbit, jadi setiap perubahan konten cukup
 * menyegarkan seluruh cache halaman publik. Lebih sederhana dan tidak ada
 * halaman (indeks kategori, sitemap, RSS, llms.txt) yang tertinggal basi.
 */
const revalidateAll = async (context: Record<string, unknown>, log: (msg: string) => void) => {
  if (context?.disableRevalidate) return
  try {
    const { revalidatePath } = await import('next/cache')
    revalidatePath('/', 'layout')
  } catch {
    // Dijalankan di luar Next.js (misalnya skrip seed): tidak ada cache yang perlu disegarkan.
    log('revalidate dilewati (di luar runtime Next.js)')
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, req, context }) => {
  // Autosave draf pada dokumen yang belum pernah terbit tidak mengubah tampilan publik.
  if (doc?._status === 'draft' && previousDoc?._status !== 'published') return doc
  await revalidateAll(context, (m) => req.payload.logger.debug(m))
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = async ({ doc, req, context }) => {
  await revalidateAll(context, (m) => req.payload.logger.debug(m))
  return doc
}

export const revalidateGlobal: GlobalAfterChangeHook = async ({ doc, req, context }) => {
  await revalidateAll(context, (m) => req.payload.logger.debug(m))
  return doc
}
