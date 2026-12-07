import { toast } from 'sonner'
import FloatingAlerts, { FloatingAlert } from '@/components/layout/FloatingAlerts'
import PageShell from '@/components/layout/PageShell'
import EntryList, { EntryListSkeleton } from '@/components/timer/EntryList'
import TimerWidget from '@/components/timer/TimerWidget'
import TodayDialCard from '@/components/timer/TodayDialCard'
import { useFavouriteEntries } from '@/hooks/useFavouriteEntries'
import { useLocalDay } from '@/hooks/useLocalDay'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useTimeEntriesList, useTimeEntryMutations } from '@/hooks/useTimeEntries'
import { useTimerControlActions } from '@/hooks/useTimerControlActions'
import { DESKTOP_MEDIA_QUERY } from '@/lib/breakpoints'
import { localDayRange } from '@/lib/dates'
import type { TimeEntry } from '@/types'

export default function Today() {
  const today = useLocalDay()
  const { from, to } = localDayRange(today)

  const { entries, isLoading, error } = useTimeEntriesList({ from: from ?? undefined, to: to ?? undefined })
  const { deleteEntry, createEntry } = useTimeEntryMutations({ entries })
  const { startTimer } = useTimerControlActions()
  const { addFavourite, removeFavourite, isFavourite } = useFavouriteEntries()
  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY)

  const handleContinueEntry = (entry: TimeEntry) => {
    void startTimer({
      projectId: entry.project_id,
      description: entry.description ?? '',
    })
  }

  const handleDeleted = (entry: TimeEntry) => {
    toast('Entry deleted', {
      description: entry.description || entry.projects?.name || undefined,
      action: {
        label: 'Undo',
        onClick: () => {
          createEntry({
            project_id: entry.project_id,
            description: entry.description ?? '',
            started_at: entry.started_at,
            stopped_at: entry.stopped_at,
            duration_seconds: entry.duration_seconds,
          }).catch(() => toast.error("Couldn't restore the entry"))
        },
      },
    })
  }

  const completedEntries = entries.filter((entry) => entry.stopped_at !== null)

  return (
    <PageShell
      title="Today"
      subtitle={today.toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })}
      contentClassName="relative flex flex-col md:flex-row md:rounded-r-none"
    >
      <FloatingAlerts>
        {error ? <FloatingAlert>{error.message}</FloatingAlert> : null}
      </FloatingAlerts>

      <TimerWidget isEntriesLoading={isLoading} />

      <div className="flex flex-col gap-4 rounded-t-2xl bg-transparent p-4 pt-12 md:w-[22rem] md:shrink-0 md:overflow-y-auto md:rounded-none md:rounded-l-2xl md:bg-surface-2 md:pt-6 lg:w-[26rem]">
        {isDesktop ? <TodayDialCard entries={entries} isLoading={isLoading} /> : null}

        {isLoading ? (
          <EntryListSkeleton />
        ) : (
          <EntryList
            entries={completedEntries}
            deleteEntry={deleteEntry}
            onDeleted={handleDeleted}
            onContinueEntry={handleContinueEntry}
            onPinEntry={addFavourite}
            onUnpinEntry={removeFavourite}
            isFavourite={isFavourite}
          />
        )}
      </div>
    </PageShell>
  )
}
