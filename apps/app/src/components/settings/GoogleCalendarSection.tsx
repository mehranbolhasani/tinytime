import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useGoogleCalendar } from '@/hooks/useGoogleCalendar'
import { cn } from '@/lib/utils'

export default function GoogleCalendarSection() {
  const {
    connection,
    calendars,
    selectedCalendarIds,
    isLoadingConnection,
    isLoadingCalendars,
    connect,
    disconnect,
    isConnecting,
    isDisconnecting,
    isTogglingCalendar,
    toggleCalendar,
  } = useGoogleCalendar()

  const showCalendars = connection.connected && !connection.needsReconnect

  return (
    <section className="space-y-2 py-5 border-t border-border/20">
      <div className="space-y-0.5">
        <p className="text-sm font-medium text-shell-foreground">Google Calendar</p>
        <p className="text-xs text-shell-muted">
          {connection.connected
            ? connection.email ?? 'Connected'
            : 'Connect to show your events on the Calendar page.'}
        </p>
      </div>

      {connection.needsReconnect ? (
        <p className="rounded-md border border-amber-300/40 bg-amber-500/10 px-2 py-1 text-xs text-amber-700 dark:text-amber-300">
          Your Google authorization expired. Reconnect to load events.
        </p>
      ) : null}

      {connection.needsReconnect ? (
        <Button
          type="button"
          size="sm"
          onClick={() => connect()}
          disabled={isConnecting || isLoadingConnection}
          className="w-full bg-shell-raised text-shell-foreground"
        >
          {isConnecting ? 'Connecting...' : 'Reconnect'}
        </Button>
      ) : null}

      {connection.connected ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => disconnect()}
          disabled={isDisconnecting || isLoadingConnection}
          className="w-full bg-shell-raised text-shell-foreground"
        >
          {isDisconnecting ? 'Disconnecting...' : 'Disconnect'}
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          onClick={() => connect()}
          disabled={isConnecting || isLoadingConnection}
          className="w-full bg-shell-raised text-shell-foreground"
        >
          {isConnecting ? 'Connecting...' : 'Connect Google Calendar'}
        </Button>
      )}

      {showCalendars ? (
        <div className="space-y-1.5 pt-1">
          <p className="text-xs font-medium text-shell-foreground">Calendars shown in day view</p>
          {isLoadingCalendars ? (
            <p className="text-xs text-shell-foreground">Loading calendars...</p>
          ) : calendars.length === 0 ? (
            <p className="text-xs text-shell-foreground">No calendars found in this Google account.</p>
          ) : (
            <div className="space-y-2">
              {calendars.map((calendar) => {
                const isSelected = selectedCalendarIds.includes(calendar.id)
                return (
                  <button
                    key={calendar.id}
                    type="button"
                    disabled={isTogglingCalendar}
                    onClick={() => {
                      void toggleCalendar(calendar).catch((toggleError: unknown) => {
                        toast.error(
                          toggleError instanceof Error
                            ? toggleError.message
                            : 'Unable to update selected calendars.'
                        )
                      })
                    }}
                    className={cn(
                      'flex w-full items-center justify-between rounded-md border px-2 py-2 text-left text-xs transition-colors',
                      isSelected
                        ? 'border-primary/5 bg-primary text-shell-foreground'
                        : 'bg-shell-raised/60 text-shell-muted hover:text-shell-foreground border-transparent'
                    )}
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: calendar.backgroundColor ?? undefined }} />
                      <span className="truncate">{calendar.summary}</span>
                    </span>
                    <span>{isSelected ? 'On' : 'Off'}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      ) : null}
    </section>
  )
}
