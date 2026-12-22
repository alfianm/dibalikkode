import { getAdsTxt } from '@/lib/ads'

export const revalidate = 600

export async function GET() {
  const lines = await getAdsTxt()
  if (!lines.length) return new Response('ads.txt belum diisi\n', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
  return new Response(`${lines.join('\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
