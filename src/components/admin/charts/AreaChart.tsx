'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'

type Point = { day: string; value: number }

const dayFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const numFmt = new Intl.NumberFormat('id-ID')
const compact = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 })
const label = (day: string) => dayFmt.format(new Date(`${day}T00:00:00Z`)).replace('.', '')

/** Batas atas sumbu Y yang enak dibaca: 1, 2, 2.5, 5 × 10^n. */
const niceMax = (v: number) => {
  if (v <= 4) return 4
  const pow = 10 ** Math.floor(Math.log10(v))
  const step = [1, 2, 2.5, 5, 10].find((s) => s * pow >= v / 1)!
  return step * pow
}

/** Kurva monoton (Fritsch–Carlson): mulus tanpa melengkung di bawah nol atau melewati titik data. */
function monotonePath(pts: [number, number][]) {
  if (pts.length < 2) return ''
  const n = pts.length
  const dx = pts.slice(1).map((p, i) => p[0] - pts[i][0])
  const m = pts.slice(1).map((p, i) => (p[1] - pts[i][1]) / dx[i])
  const t = pts.map((_, i) => (i === 0 ? m[0] : i === n - 1 ? m[n - 2] : m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2))
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0
      t[i + 1] = 0
      continue
    }
    const a = t[i] / m[i]
    const b = t[i + 1] / m[i]
    const h = a * a + b * b
    if (h > 9) {
      const s = 3 / Math.sqrt(h)
      t[i] = s * a * m[i]
      t[i + 1] = s * b * m[i]
    }
  }
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    d += ` C${pts[i][0] + h},${pts[i][1] + t[i] * h} ${pts[i + 1][0] - h},${pts[i + 1][1] - t[i + 1] * h} ${pts[i + 1][0]},${pts[i + 1][1]}`
  }
  return d
}

/**
 * Grafik area kunjungan. Arahkan kursor atau fokus lalu pakai panah kiri/kanan untuk membaca tiap hari.
 */
export function AreaChart({ points, unit = 'kunjungan', height = 280 }: { points: Point[]; unit?: string; height?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(720)
  const [active, setActive] = useState<number | null>(null)
  const gid = useId().replace(/:/g, '')

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const pad = { l: 44, r: 16, t: 16, b: 34 }
  const max = niceMax(Math.max(...points.map((p) => p.value), 0))
  const innerW = width - pad.l - pad.r
  const innerH = height - pad.t - pad.b
  const x = (i: number) => pad.l + (points.length > 1 ? (i / (points.length - 1)) * innerW : innerW / 2)
  const y = (v: number) => pad.t + innerH - (v / max) * innerH
  const coords = useMemo(() => points.map((p, i) => [x(i), y(p.value)] as [number, number]), [points, width, max]) // eslint-disable-line react-hooks/exhaustive-deps
  const line = monotonePath(coords)
  const total = points.reduce((n, p) => n + p.value, 0)
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f))
  // Satu label tanggal tiap ±64px agar tidak bertumpuk di layar sempit
  const labelEvery = Math.max(1, Math.ceil(points.length / Math.max(2, Math.min(7, Math.floor(innerW / 64)))))
  const empty = total === 0

  const pick = (clientX: number) => {
    const rect = box.current!.getBoundingClientRect()
    const rel = clientX - rect.left - pad.l
    setActive(Math.max(0, Math.min(points.length - 1, Math.round((rel / innerW) * (points.length - 1)))))
  }

  const a = active != null ? points[active] : null
  const tipLeft = active != null ? Math.min(Math.max(coords[active][0], 90), width - 90) : 0

  return (
    <div className="dk-chart" ref={box} style={{ height }}>
      <svg
        width={width}
        height={height}
        role="img"
        tabIndex={0}
        aria-label={`Grafik ${unit} ${points.length} hari: total ${numFmt.format(total)}. Gunakan panah kiri dan kanan untuk membaca per hari.`}
        onPointerMove={(e) => pick(e.clientX)}
        onPointerLeave={() => setActive(null)}
        onBlur={() => setActive(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') setActive((i) => Math.min(points.length - 1, (i ?? -1) + 1))
          else if (e.key === 'ArrowLeft') setActive((i) => Math.max(0, (i ?? points.length) - 1))
          else return
          e.preventDefault()
        }}
      >
        <defs>
          <linearGradient id={`a${gid}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--dk-chart)" stopOpacity="0.22" />
            <stop offset="1" stopColor="var(--dk-chart)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line className="dk-chart__grid" x1={pad.l} x2={width - pad.r} y1={y(t)} y2={y(t)} />
            <text className="dk-chart__axis" x={pad.l - 10} y={y(t)} dy="0.35em" textAnchor="end">
              {compact.format(t)}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          i % labelEvery === 0 || i === points.length - 1 ? (
            <text key={p.day} className="dk-chart__axis" x={x(i)} y={height - 10} textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}>
              {label(p.day)}
            </text>
          ) : null,
        )}
        {!empty && (
          <>
            <path d={`${line} L${x(points.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={`url(#a${gid})`} />
            <path d={line} className="dk-chart__line" />
            {points.length <= 31 &&
              coords.map(([cx, cy], i) => (i % labelEvery === 0 || i === points.length - 1 ? <circle key={i} className="dk-chart__dot" cx={cx} cy={cy} r={4} /> : null))}
          </>
        )}
        {a && active != null && (
          <g>
            <line className="dk-chart__guide" x1={coords[active][0]} x2={coords[active][0]} y1={pad.t} y2={y(0)} />
            <circle className="dk-chart__dot dk-chart__dot--active" cx={coords[active][0]} cy={coords[active][1]} r={7} />
          </g>
        )}
      </svg>
      {a && active != null && (
        <div className="dk-chart__tip" style={{ left: tipLeft, top: Math.max(4, coords[active][1] - 70) }} role="status">
          <span>{label(a.day)}</span>
          <strong>
            {numFmt.format(a.value)} {unit}
          </strong>
        </div>
      )}
      {empty && <p className="dk-chart__empty">Belum ada kunjungan tercatat di rentang ini. Grafik terisi otomatis saat artikel dibaca.</p>}
    </div>
  )
}
