import { formatCount, formatMediumDate } from '@/lib/site'

import { CalendarIcon, ClockIcon, EyeIcon, MessageIcon } from './Icons'

/** Baris meta artikel: tanggal, waktu baca, jumlah dibaca, komentar. Angka yang belum ada datanya tidak ditampilkan. */
export function MetaIcons({
  date,
  minutes,
  views,
  comments,
  commentsHref,
  level,
  className,
}: {
  date?: string | null
  minutes?: number | null
  views?: number | null
  comments?: number | null
  commentsHref?: string
  level?: string | null
  className?: string
}) {
  const commentText = comments != null ? `${formatCount(comments)} komentar` : null
  return (
    <div className={`meta-icons${className ? ` ${className}` : ''}`}>
      {date && (
        <span>
          <CalendarIcon />
          <time dateTime={date}>{formatMediumDate(date)}</time>
        </span>
      )}
      <span>
        <ClockIcon />
        {minutes ?? 1} menit baca
      </span>
      {level && (
        <span className="meta-icons__level">
          <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M5 20v-5M12 20V9M19 20V4" />
          </svg>
          {level}
        </span>
      )}
      {views ? (
        <span>
          <EyeIcon />
          {formatCount(views)} dibaca
        </span>
      ) : null}
      {commentText && (
        <span className="meta-icons__comments">
          <MessageIcon />
          {commentsHref ? <a href={commentsHref}>{commentText}</a> : commentText}
        </span>
      )}
    </div>
  )
}
