import { localDateKey } from '@/lib/dates'
import { formatDuration } from '@/lib/utils'
import type { TimeEntry } from '@/types'

interface ProjectDuration {
  seconds: number
  name: string
  color: string
}

function getDateKey(dateInput: string): string | null {
  const date = new Date(dateInput)
  if (Number.isNaN(date.getTime())) {
    return null
  }

  return localDateKey(date)
}

function calculateSummary(entries: TimeEntry[]) {
  const totalSeconds = entries.reduce((sum, entry) => sum + (entry.duration_seconds ?? 0), 0)
  const dayKeys = new Set(entries.map((entry) => getDateKey(entry.started_at)).filter(Boolean))
  const trackedDays = dayKeys.size
  const dailyAverage = trackedDays > 0 ? Math.round(totalSeconds / trackedDays) : 0

  const projectDurations = entries.reduce<Record<string, ProjectDuration>>((map, entry) => {
    const key = entry.project_id ?? 'no-project'
    if (!map[key]) {
      map[key] = {
        seconds: 0,
        name: entry.projects?.name ?? 'No project',
        color: entry.projects?.color ?? 'var(--muted-foreground)',
      }
    }

    map[key].seconds += entry.duration_seconds ?? 0
    return map
  }, {})

  const topProject =
    (Object.values(projectDurations).sort((a, b) => b.seconds - a.seconds)[0] as ProjectDuration | undefined) ??
    null

  return { totalSeconds, trackedDays, dailyAverage, topProject }
}

interface StatCardProps {
  label: string
  value: React.ReactNode
  hint?: React.ReactNode
}

function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-xl bg-card p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="truncate text-2xl font-semibold tracking-tight tabular-nums text-foreground">{value}</div>
      <p className="min-h-4 truncate text-xs text-muted-foreground">{hint}</p>
    </div>
  )
}

interface SummaryBarProps {
  entries: TimeEntry[]
  from?: string | null
  to?: string | null
}

export default function SummaryBar({ entries, from, to }: SummaryBarProps) {
  const summary = calculateSummary(entries)
  const top = summary.topProject
  const daysInRange =
    from && to
      ? Math.round((new Date(to).getTime() - new Date(from).getTime()) / 86_400_000)
      : null

  return (
    <section className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      <StatCard
        label="Total time"
        value={formatDuration(summary.totalSeconds)}
        hint={entries.length === 1 ? '1 entry' : `${entries.length} entries`}
      />
      <StatCard
        label="Tracked days"
        value={summary.trackedDays}
        hint={daysInRange ? `of ${daysInRange} days` : 'days with entries'}
      />
      <StatCard
        label="Daily average"
        value={formatDuration(summary.dailyAverage)}
        hint="per tracked day"
      />
      <StatCard
        label="Top project"
        value={
          top ? (
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: top.color }}
                aria-hidden
              />
              <span className="truncate text-lg">{top.name}</span>
            </span>
          ) : (
            '—'
          )
        }
        hint={top ? formatDuration(top.seconds) : undefined}
      />
    </section>
  )
}
