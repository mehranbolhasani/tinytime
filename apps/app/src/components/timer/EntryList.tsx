import { useMemo, useState } from 'react'
import { Clock, MoreHorizontal } from 'lucide-react'
import EntryEditDialog from '@/components/calendar/EntryEditDialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { toSafeHexColor } from '@/lib/color'
import { cn, formatDuration, formatTime } from '@/lib/utils'
import type { TimeEntry } from '@/types'

interface EntryListProps {
  entries: TimeEntry[]
  deleteEntry: (id: string) => Promise<string>
  onDeleted?: (entry: TimeEntry) => void
  onContinueEntry?: (entry: TimeEntry) => void
  onPinEntry?: (entry: TimeEntry) => void
  onUnpinEntry?: (id: string) => void
  isFavourite?: (entry: TimeEntry) => boolean
}

export default function EntryList({ entries, deleteEntry, onDeleted, onContinueEntry, onPinEntry, onUnpinEntry, isFavourite }: EntryListProps) {
  const [editingEntry, setEditingEntry] = useState<TimeEntry | null>(null)
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const totalDuration = useMemo(
    () => entries.reduce((sum, entry) => sum + (entry.duration_seconds ?? 0), 0),
    [entries]
  )

  const handleOpenEdit = (entry: TimeEntry) => {
    setEditingEntry(entry)
  }

  const handleDelete = async (entry: TimeEntry) => {
    setIsDeletingId(entry.id)
    setError('')
    try {
      await deleteEntry(entry.id)
      onDeleted?.(entry)
    } catch (deleteError) {
      setError((deleteError as Error)?.message ?? 'Unable to delete entry.')
    } finally {
      setIsDeletingId(null)
    }
  }

  return (
    <section className="flex w-full flex-col gap-2 items-center">
      {entries.length > 0 ? (
        <header className="flex w-full items-baseline justify-between px-1">
          <h2 className="text-sm font-medium text-foreground">
            {entries.length === 1 ? '1 entry' : `${entries.length} entries`}
          </h2>
          <p className="text-sm tabular-nums text-muted-foreground">
            {formatDuration(totalDuration)} logged
          </p>
        </header>
      ) : null}

      {entries.length === 0 ? (
        <div className="flex w-full flex-col items-center gap-2 rounded-2xl px-6 py-8 text-center">
          <Clock className="size-6 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">Nothing logged yet today</p>
          <p className="text-sm text-muted-foreground">Start the timer and your entries will show up here.</p>
        </div>
      ) : (
        <ul className="flex w-full flex-col gap-2">
          {entries.map((entry) => {
            return (
              <li key={entry.id} className="overflow-hidden">
                <div className="group flex h-12 items-center gap-3 rounded-xl bg-card pl-3 pr-1 transition-colors duration-150 hover:bg-tint/60">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: entry.projects ? toSafeHexColor(entry.projects.color) : 'var(--muted-foreground)' }}
                    aria-hidden="true"
                  />
                  <span className={cn('min-w-0 flex-1 truncate text-sm', entry.description ? 'text-foreground' : 'text-muted-foreground')}>
                    {entry.description || entry.projects?.name || 'Untitled'}
                  </span>
                  <span className="hidden shrink-0 text-xs tabular-nums text-muted-foreground sm:inline">
                    {formatTime(entry.started_at)}
                  </span>
                  <span className="w-14 shrink-0 text-right text-sm font-medium tabular-nums text-foreground">
                    {formatDuration(entry.duration_seconds ?? 0)}
                  </span>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Entry actions"
                        disabled={isDeletingId === entry.id}
                        className="text-muted-foreground/70 transition-opacity duration-100 hover:text-foreground"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {onContinueEntry ? (
                        <DropdownMenuItem onClick={() => onContinueEntry(entry)}>
                          Continue
                        </DropdownMenuItem>
                      ) : null}
                      {isFavourite?.(entry) ? (
                        <DropdownMenuItem onClick={() => onUnpinEntry?.(entry.id)}>
                          Unpin
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem onClick={() => onPinEntry?.(entry)}>
                          Pin as favourite
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => handleOpenEdit(entry)}>Edit</DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => handleDelete(entry)}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
              </div>
            </li>
          )
        })}
        </ul>
      )}

      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}

      <EntryEditDialog
        entry={editingEntry}
        open={Boolean(editingEntry)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setEditingEntry(null)
          }
        }}
      />
    </section>
  )
}

/** Same shape as the list it replaces, so the column does not resize on load. */
export function EntryListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <section className="flex flex-col gap-2 items-center">
      <ul className="flex w-full flex-col gap-2" aria-hidden="true">
        {Array.from({ length: rows }, (_, index) => (
          <li key={`entry-skeleton-${index}`}>
            <Skeleton className="h-12 w-full rounded-xl" />
          </li>
        ))}
      </ul>
    </section>
  )
}
