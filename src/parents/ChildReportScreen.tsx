import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Avatar } from '../components/Avatar.tsx'
import { WordArt } from '../art/WordArt.tsx'
import { worlds } from '../content/index.ts'
import { loadReportData, type ReportData } from '../data/reports.ts'
import { useSession } from '../state/session.ts'
import { buildReport, type DayMinutes, type WordRef } from './report.ts'
import styles from './report.module.css'
import page from './parents.module.css'

/** Reporte de un niño para sus padres: tiempo de juego, mundos y palabras. */
export function ChildReportScreen() {
  const { childId } = useParams()
  const navigate = useNavigate()
  const child = useSession((s) => s.children.find((c) => c.id === childId))
  // La fecha de "hoy" se fija al cargar, no en cada render.
  const [data, setData] = useState<(ReportData & { now: Date }) | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!childId) return
    let alive = true
    loadReportData(childId).then(
      (d) => alive && setData({ ...d, now: new Date() }),
      (e: Error) => alive && setError(e.message),
    )
    return () => {
      alive = false
    }
  }, [childId])

  const report = useMemo(() => (data ? buildReport(worlds, data) : null), [data])

  if (!child) return <Navigate to="/parents" replace />

  return (
    <main className={page.page}>
      <header className={styles.header}>
        <button type="button" className={page.secondary} onClick={() => navigate('/parents')}>
          ← Back
        </button>
        <Avatar avatar={child.avatar} size={48} />
        <h1 className={styles.title}>{child.nickname}’s progress</h1>
      </header>

      {error && (
        <p className={page.error} role="alert">
          {error}
        </p>
      )}
      {!report && !error && <p className={page.muted}>Loading…</p>}

      {report && data && (
        <>
          {!data.online && (
            <p className={styles.notice}>Offline: showing what was played on this phone only.</p>
          )}

          <section className={styles.tiles} aria-label="Summary">
            <Tile label="Stars" value={`⭐ ${report.stars}`} />
            <Tile label="Lessons done" value={`${report.lessonsDone} / ${report.lessonsTotal}`} />
            <Tile label="Words learned" value={String(report.learned.length)} />
          </section>

          <section className={page.card} aria-labelledby="time-title">
            <h2 id="time-title" className={page.subtitle}>
              Play time, last 7 days
            </h2>
            <p className={page.muted}>
              Today {report.todayMinutes} min · This week {report.weekMinutes} min
              {child.dailyLimitMinutes
                ? ` · Limit ${child.dailyLimitMinutes} min a day`
                : ' · No daily limit'}
            </p>
            <MinutesChart days={report.days} limit={child.dailyLimitMinutes} />
          </section>

          <section className={page.card} aria-labelledby="worlds-title">
            <h2 id="worlds-title" className={page.subtitle}>
              Worlds
            </h2>
            <ul className={styles.worlds}>
              {report.worlds.map((w) => (
                <li key={w.id} className={styles.worldRow}>
                  <span className={styles.worldName}>
                    <span aria-hidden>{w.emoji}</span> {w.title}
                  </span>
                  <span
                    className={styles.meter}
                    role="meter"
                    aria-valuemin={0}
                    aria-valuemax={w.total}
                    aria-valuenow={w.done}
                    aria-label={`${w.title}: ${w.done} of ${w.total} lessons`}
                  >
                    <span style={{ width: `${(w.done / w.total) * 100}%`, background: w.color }} />
                  </span>
                  <span className={styles.worldCount}>
                    {w.done}/{w.total}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <WordsSection
            title="Words learned"
            empty="No words learned yet. A word counts as learned after a few right answers in a row."
            words={report.learned}
          />
          <WordsSection
            title="Still practicing"
            empty="Nothing to practice right now."
            words={report.practicing}
            hint="These come back in Practice! on the map until they stick."
          />
        </>
      )}
    </main>
  )
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.tile}>
      <span className={styles.tileLabel}>{label}</span>
      <span className={styles.tileValue}>{value}</span>
    </div>
  )
}

function WordsSection({
  title,
  words,
  empty,
  hint,
}: {
  title: string
  words: WordRef[]
  empty: string
  hint?: string
}) {
  return (
    <section className={page.card}>
      <h2 className={page.subtitle}>
        {title} <span className={styles.count}>{words.length}</span>
      </h2>
      {hint && words.length > 0 && <p className={page.muted}>{hint}</p>}
      {words.length === 0 ? (
        <p className={page.muted}>{empty}</p>
      ) : (
        <ul className={styles.chips}>
          {words.map(({ worldId, word }) => (
            <li key={word.id} className={styles.chip}>
              <WordArt worldId={worldId} word={word} size={32} />
              {word.text}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

// ---------------------------------------------------------------------------
// Gráfico de minutos por día (columnas)
// ---------------------------------------------------------------------------
const W = 320
const H = 170
const PAD = { top: 22, right: 8, bottom: 26, left: 30 }
const BAR = 24
const BAR_COLOR = '#2f7de1'

function niceMax(value: number): number {
  for (const step of [10, 20, 30, 45, 60, 90, 120, 180, 240]) if (value <= step) return step
  return Math.ceil(value / 60) * 60
}

export function MinutesChart({ days, limit }: { days: DayMinutes[]; limit: number | null }) {
  const [active, setActive] = useState<number | null>(null)
  const max = niceMax(Math.max(10, limit ?? 0, ...days.map((d) => d.minutes)))
  const plotH = H - PAD.top - PAD.bottom
  const band = (W - PAD.left - PAD.right) / days.length
  const y = (m: number) => PAD.top + plotH - (m / max) * plotH
  const today = days.length - 1

  return (
    <div className={styles.chart}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Minutes played per day">
        {/* Rejilla discreta: base y máximo */}
        {[0, max / 2, max].map((m) => (
          <g key={m}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(m)} y2={y(m)} className={styles.grid} />
            <text x={PAD.left - 6} y={y(m) + 4} textAnchor="end" className={styles.axis}>
              {m}
            </text>
          </g>
        ))}
        {days.map((d, i) => {
          const cx = PAD.left + band * i + band / 2
          const top = y(d.minutes)
          const h = PAD.top + plotH - top
          return (
            <g
              key={d.day}
              tabIndex={0}
              role="img"
              aria-label={`${d.label}: ${d.minutes} minutes`}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(i)}
            >
              {/* Zona táctil más grande que la barra */}
              <rect x={cx - band / 2} y={PAD.top} width={band} height={plotH} fill="transparent" />
              {h > 0 && (
                <path
                  d={columnPath(cx - BAR / 2, top, BAR, h)}
                  fill={BAR_COLOR}
                  opacity={active === null || active === i ? 1 : 0.55}
                />
              )}
              <text x={cx} y={H - 8} textAnchor="middle" className={styles.axis}>
                {i === today ? 'Today' : d.label}
              </text>
              {i === today && d.minutes > 0 && (
                <text x={cx} y={top - 6} textAnchor="middle" className={styles.value}>
                  {d.minutes}
                </text>
              )}
            </g>
          )
        })}
        {/* A la izquierda, lejos de "hoy" (que lleva su número); con borde blanco por si cruza una barra. */}
        {limit && (
          <g>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(limit)} y2={y(limit)} className={styles.limit} />
            <text x={PAD.left + 2} y={y(limit) - 5} className={styles.limitLabel}>
              Limit {limit} min
            </text>
          </g>
        )}
      </svg>
      {active !== null && (
        <div
          className={styles.tooltip}
          style={{ left: `${((PAD.left + band * active + band / 2) / W) * 100}%` }}
          role="status"
        >
          <strong>{days[active].label}</strong> {days[active].minutes} min
        </div>
      )}
      <details className={styles.table}>
        <summary>Show as table</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Minutes</th>
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.day}>
                <td>
                  {d.label} {d.day}
                </td>
                <td>{d.minutes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}

/** Columna con la punta redondeada (4px) y la base recta. */
function columnPath(x: number, top: number, w: number, h: number): string {
  const r = Math.min(4, h, w / 2)
  return `M${x} ${top + h} V${top + r} Q${x} ${top} ${x + r} ${top} H${x + w - r} Q${x + w} ${top} ${x + w} ${top + r} V${top + h} Z`
}
