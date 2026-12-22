'use client'

import { useState } from 'react'

import { CheckIcon, CopyIcon } from '@/components/site/Icons'

export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState('ok')
    } catch {
      setState('fail')
    }
    setTimeout(() => setState('idle'), 1800)
  }

  return (
    <button type="button" className="code__copy" onClick={copy} aria-live="polite">
      {state === 'ok' ? <CheckIcon /> : <CopyIcon />}
      {state === 'ok' ? 'Tersalin' : state === 'fail' ? 'Gagal menyalin' : 'Salin'}
    </button>
  )
}
