import { codeToHtml } from 'shiki'

import { CODE_LANGUAGES } from '@/blocks'

import { CopyButton } from './CopyButton'

const LABELS = Object.fromEntries(CODE_LANGUAGES) as Record<string, string>

/**
 * Highlight dilakukan di server saat render; browser hanya menerima HTML berwarna.
 * Blok tanpa isi (misalnya draf autosave yang baru ditambah) tidak dirender.
 */
export async function CodeBlock({ code, language, filename }: { code?: string | null; language?: string | null; filename?: string | null }) {
  if (!code?.trim()) return null
  const lang = language || 'text'
  let html: string
  try {
    html = await codeToHtml(code, {
      lang,
      themes: { light: 'github-light', dark: 'github-dark-dimmed' },
      defaultColor: false,
    })
  } catch {
    html = await codeToHtml(code, { lang: 'text', themes: { light: 'github-light', dark: 'github-dark-dimmed' }, defaultColor: false })
  }

  return (
    <figure className="code">
      <div className="code__bar">
        <span className="code__name">{filename || LABELS[lang] || lang}</span>
        <CopyButton text={code} />
      </div>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  )
}
