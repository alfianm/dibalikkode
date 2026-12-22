import { buildLlmsTxt } from '@/lib/feeds'

export const revalidate = 600

export async function GET() {
  return new Response(await buildLlmsTxt(false), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
