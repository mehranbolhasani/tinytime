import { formatDuration } from '@/lib/utils'
import type { TimeEntry } from '@/types'

interface ProjectBucket {
  id: string
  name: string
  color: string
  seconds: number
}

function buildProjectBuckets(entries: TimeEntry[]): ProjectBucket[] {
  const buckets = entries.reduce<Record<string, ProjectBucket>>((map, entry) => {
    const key = entry.project_id ?? 'no-project'
    if (!map[key]) {
      map[key] = {
        id: key,
        name: entry.projects?.name ?? 'No project',
        color: entry.projects?.color ?? 'var(--muted-foreground)',
        seconds: 0,
      }
    }

    map[key].seconds += entry.duration_seconds ?? 0
    return map
  }, {})

  return Object.values(buckets).sort((a, b) => b.seconds - a.seconds)
}

interface ProjectBreakdownProps {
  entries: TimeEntry[]
}

export default function ProjectBreakdown({ entries }: ProjectBreakdownProps) {
  const rows = buildProjectBuckets(entries)

  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">No project data for selected filters.</p>
  }

  const total = rows.reduce((sum, row) => sum + row.seconds, 0)

  return (
    <ul className="flex flex-col gap-3">
      {rows.map((row) => {
        const share = total > 0 ? row.seconds / total : 0
        return (
          <li key={row.id} className="grid grid-cols-[minmax(0,1fr)_auto_3rem] items-center gap-x-3 gap-y-1.5">
            <span className="flex min-w-0 items-center gap-2 text-sm text-foreground">
              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: row.color }} aria-hidden />
              <span className="truncate">{row.name}</span>
            </span>
            <span className="text-sm font-medium tabular-nums text-foreground">{formatDuration(row.seconds)}</span>
            <span className="text-right text-xs tabular-nums text-muted-foreground">{Math.round(share * 100)}%</span>
            <div className="col-span-3 h-1.5 overflow-hidden rounded-full bg-tint" aria-hidden>
              <div
                className="h-full rounded-full transition-[width] duration-500 ease-out"
                style={{ width: `${Math.max(share * 100, 1)}%`, backgroundColor: row.color }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
