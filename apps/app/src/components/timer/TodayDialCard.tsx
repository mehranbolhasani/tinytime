import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ClockDial from '@/components/clock-calendar/ClockDial'
import DialTotal from '@/components/clock-calendar/DialTotal'
import { useTimerContext } from '@/contexts/TimerContext'
import { useLocalDay } from '@/hooks/useLocalDay'
import { useMinuteNow } from '@/hooks/useMinuteNow'
import { entriesToDialArcs, maxDrawableMinute } from '@/lib/clockCalendar'
import type { TimeEntry } from '@/types'

interface TodayDialCardProps {
  entries: TimeEntry[]
  isLoading?: boolean
}

export default function TodayDialCard({ entries, isLoading = false }: TodayDialCardProps) {
  const navigate = useNavigate()
  const { activeEntry } = useTimerContext()
  const minuteNow = useMinuteNow()
  const dayStart = useLocalDay()

  const completedEntries = useMemo(
    () => entries.filter((entry) => entry.stopped_at !== null),
    [entries]
  )
  const arcs = useMemo(
    () => entriesToDialArcs(completedEntries, dayStart, minuteNow),
    [completedEntries, dayStart, minuteNow]
  )

  const isEmpty = !isLoading && entries.length === 0 && !activeEntry

  return (
    <button
      type="button"
      aria-label="Open today in clock view"
      onClick={() => navigate('/calendar?view=clock')}
      className="mx-auto w-full rounded-2xl p-2 transition-colors hover:bg-card/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="mx-auto flex w-full justify-center">
        <ClockDial
          dayStart={dayStart}
          arcs={isLoading ? [] : arcs}
          activeEntry={activeEntry}
          interactive={false}
          size="compact"
          nowMinute={maxDrawableMinute(dayStart, minuteNow)}
          centerPrimary={
            isLoading ? '' : isEmpty ? '0m' : <DialTotal entries={completedEntries} activeEntry={activeEntry} />
          }
          centerSecondary={isLoading ? undefined : isEmpty ? 'nothing yet' : 'today'}
        />
      </div>
    </button>
  )
}
