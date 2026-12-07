import { useState } from 'react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { CalendarDays } from 'lucide-react'

export type RangePreset = 'this_week' | 'last_week' | 'this_month' | 'last_month' | 'custom'

const PRESET_RANGES: { id: RangePreset; label: string }[] = [
  { id: 'this_week', label: 'This week' },
  { id: 'last_week', label: 'Last week' },
  { id: 'this_month', label: 'This month' },
  { id: 'last_month', label: 'Last month' },
]

interface DateRangePickerProps {
  range: RangePreset
  customFrom: string | null
  customTo: string | null
  onRangeChange: (range: RangePreset) => void
  onApplyCustom: (from: string | null, to: string | null) => void
  actions?: ReactNode
}

export default function DateRangePicker({
  range,
  customFrom,
  customTo,
  onRangeChange,
  onApplyCustom,
  actions,
}: DateRangePickerProps) {
  const [draftFrom, setDraftFrom] = useState(customFrom ?? '')
  const [draftTo, setDraftTo] = useState(customTo ?? '')
  const isInvalidRange = Boolean(draftFrom && draftTo && draftFrom > draftTo)

  return (
    <section className="space-y-3 rounded-xl bg-card p-3 overflow-x-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="radiogroup" aria-label="Date range" className="flex min-w-0 gap-0.5 overflow-x-auto rounded-lg bg-tint p-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {PRESET_RANGES.map((preset) => (
            <button
              key={preset.id}
              type="button"
              role="radio"
              aria-checked={range === preset.id}
              onClick={() => onRangeChange(preset.id)}
              className={cn(
                'h-8 shrink-0 rounded-md px-3 text-sm font-medium transition-[color,background-color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                range === preset.id
                  ? 'bg-card text-foreground shadow-xs ring ring-line'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            role="radio"
            aria-checked={range === 'custom'}
            aria-label="Custom range"
            onClick={() => onRangeChange('custom')}
            className={cn(
              'h-8 shrink-0 rounded-md px-3 text-sm font-medium transition-[color,background-color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              range === 'custom'
                ? 'bg-card text-foreground shadow-xs ring ring-line'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <CalendarDays className="h-4 w-4" />
          </button>
        </div>

        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>

      {range === 'custom' ? (
        <>
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-full space-y-1 sm:w-auto">
              <label htmlFor="custom-from" className="text-xs font-medium text-muted-foreground">
                From
              </label>
              <Input
                id="custom-from"
                type="date"
                value={draftFrom}
                onChange={(event) => setDraftFrom(event.target.value)}
                className="sm:w-[180px]"
                size="sm"
              />
            </div>
            <div className="w-full space-y-1 sm:w-auto">
              <label htmlFor="custom-to" className="text-xs font-medium text-muted-foreground">
                To
              </label>
              <Input
                id="custom-to"
                type="date"
                value={draftTo}
                onChange={(event) => setDraftTo(event.target.value)}
                className="sm:w-[180px]"
                size="sm"
              />
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => onApplyCustom(draftFrom || null, draftTo || null)}
              disabled={!draftFrom || !draftTo || isInvalidRange}
            >
              Apply
            </Button>
          </div>
          {isInvalidRange ? (
            <p role="alert" className="text-xs text-destructive">
              "To" must be on or after "From".
            </p>
          ) : null}
        </>
      ) : null}
    </section>
  )
}
