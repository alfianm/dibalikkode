/**
 * Menjalankan build produksi persis seperti di Docker: server standalone + aset statis + font OG.
 * `next start` tidak mendukung `output: 'standalone'`, jadi `npm start` memakai skrip ini.
 *
 * Pakai database terpisah dari database dev. Database dev skemanya di-push otomatis, dan migrasi
 * produksi akan berhenti menunggu konfirmasi "data loss" di terminal. Lihat README → Uji mode produksi di lokal.
 */
import 'dotenv/config'

import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync } from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const out = path.join(root, '.next/standalone')

if (!existsSync(path.join(out, 'server.js'))) {
  console.error('Build produksi belum ada. Jalankan `npm run build` dulu.')
  process.exit(1)
}

cpSync(path.join(root, '.next/static'), path.join(out, '.next/static'), { recursive: true })
cpSync(path.join(root, 'public'), path.join(out, 'public'), { recursive: true })
for (const font of [
  'plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff',
  'inter/files/inter-latin-400-normal.woff',
]) {
  const target = path.join(out, 'node_modules/@fontsource', font)
  mkdirSync(path.dirname(target), { recursive: true })
  cpSync(path.join(root, 'node_modules/@fontsource', font), target)
}

const server = spawn(process.execPath, ['server.js'], {
  cwd: out,
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'production',
    PORT: process.env.PORT || '3000',
    HOSTNAME: process.env.HOSTNAME || '0.0.0.0',
    // Server berjalan dari .next/standalone; folder unggahan tetap yang di root proyek, sama dengan saat dev.
    MEDIA_DIR: path.resolve(root, process.env.MEDIA_DIR || 'media'),
  },
})
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => server.kill(sig))
server.on('exit', (code) => process.exit(code ?? 0))
