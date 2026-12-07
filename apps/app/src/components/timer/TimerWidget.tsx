import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { LoaderCircle, Play, Square } from 'lucide-react'
import ProjectSelect from '@/components/projects/ProjectSelect'
import { Button } from '@/components/ui/button'
import TimerDisplay from '@/components/timer/TimerDisplay'
import { useProjects } from '@/hooks/useProjects'
import { useTimerControlActions } from '@/hooks/useTimerControlActions'
import { useTimerContext } from '@/contexts/TimerContext'
import { isOptimisticEntry } from '@/lib/timer'

interface TimerWidgetProps {
  isEntriesLoading?: boolean
}

export default function TimerWidget({ isEntriesLoading = false }: TimerWidgetProps) {
  const { projects, isLoading: isLoadingProjects } = useProjects()
  const timer = useTimerContext()
  const activeEntry = timer.activeEntry
  const [description, setDescription] = useState(activeEntry?.description ?? '')
  const [selectedProject, setSelectedProject] = useState(activeEntry?.project_id ?? null)
  const { isSubmitting, error, startTimer, stopTimer, updateRunningEntry } = useTimerControlActions()
  const skipDescriptionCommitRef = useRef(false)
  const activeEntryRef = useRef(activeEntry)
  const syncKey = activeEntry
    ? `${activeEntry.id}|${activeEntry.description ?? ''}|${activeEntry.project_id ?? ''}`
    : 'idle'
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey)

  useEffect(() => {
    activeEntryRef.current = activeEntry
  }, [activeEntry])

  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey)
    setDescription(activeEntry?.description ?? '')
    setSelectedProject(activeEntry?.project_id ?? null)
  }

  const isOptimistic = activeEntry ? isOptimisticEntry(activeEntry) : false
  const runningDisabled = isSubmitting || isEntriesLoading || isOptimistic

  const handleStart = () => {
    if (isSubmitting || isEntriesLoading) {
      return
    }

    void startTimer({
      projectId: selectedProject,
      description,
    })
  }

  const handleStop = () => {
    void stopTimer()
  }

  const handleDescriptionCommit = () => {
    if (skipDescriptionCommitRef.current) {
      skipDescriptionCommitRef.current = false
      return
    }

    if (!activeEntry || runningDisabled) {
      return
    }

    const nextDescription = description.trim()
    const currentDescription = activeEntry.description ?? ''

    if (nextDescription === currentDescription) {
      if (description !== currentDescription) {
        setDescription(currentDescription)
      }
      return
    }

    void updateRunningEntry({ description: nextDescription }).then((saved) => {
      if (!saved) {
        setDescription(activeEntryRef.current?.description ?? '')
      }
    })
  }

  const handleRunningProjectChange = (projectId: string | null) => {
    setSelectedProject(projectId)

    if (!activeEntry || runningDisabled) {
      return
    }

    if (projectId === (activeEntry.project_id ?? null)) {
      return
    }

    void updateRunningEntry({ projectId }).then((saved) => {
      if (!saved) {
        setSelectedProject(activeEntryRef.current?.project_id ?? null)
      }
    })
  }

  const handleRunningKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      event.currentTarget.blur()
    } else if (event.key === 'Escape') {
      skipDescriptionCommitRef.current = true
      setDescription(activeEntry?.description ?? '')
      event.currentTarget.blur()
    }
  }

  const isRunning = timer.isRunning

  return (
    <section className="flex flex-col md:h-full md:min-h-0 md:flex-1">
      <div className="flex flex-col items-center justify-between overflow-hidden p-4 md:h-full md:p-12">
        <div className="flex min-h-40 items-center justify-center py-6 md:min-h-60 md:flex-1">
          <TimerDisplay />
        </div>

        <div className="w-full max-w-xl">
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (isRunning) handleStop()
              else handleStart()
            }}
            className="flex h-14 items-center gap-1 rounded-2xl bg-card p-1 ring ring-line shadow-xs"
          >
            <input
              type="text"
              id="description"
              aria-label={isRunning ? 'Running entry description' : 'Work description'}
              placeholder={isRunning ? 'Untitled session' : 'What are you working on?'}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              onBlur={isRunning ? handleDescriptionCommit : undefined}
              onKeyDown={isRunning ? handleRunningKeyDown : undefined}
              disabled={isRunning ? runningDisabled : isSubmitting || isEntriesLoading}
              className="h-12 min-w-0 flex-1 rounded-xl bg-transparent px-4 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none disabled:opacity-70"
            />

            <ProjectSelect
              value={selectedProject}
              onChange={isRunning ? handleRunningProjectChange : setSelectedProject}
              projects={projects}
              disabled={isLoadingProjects || (isRunning ? runningDisabled : isSubmitting || isEntriesLoading)}
              aria-label={isRunning ? 'Running entry project' : 'Project'}
              triggerClassName="h-10 w-auto max-w-40 shrink-0 gap-1.5 rounded-xl bg-tint/60 px-3 text-sm text-foreground ring-0 shadow-none hover:bg-tint data-[state=open]:bg-tint [&>span]:line-clamp-1"
            />

            <Button
              type="submit"
              variant={isRunning ? 'destructive' : 'default'}
              className="size-12 shrink-0 rounded-xl p-0 [&_svg]:size-4"
              disabled={isSubmitting || isEntriesLoading}
              aria-label={isRunning ? 'Stop timer' : 'Start timer'}
              aria-keyshortcuts="Meta+Shift+S Control+Shift+S"
            >
              {isSubmitting ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : isRunning ? (
                <Square className="fill-current" aria-hidden="true" />
              ) : (
                <Play className="fill-current" aria-hidden="true" />
              )}
            </Button>
          </form>

          <p role="alert" className="min-h-5 pt-2 text-center text-sm text-destructive">
            {error}
          </p>
        </div>
      </div>
    </section>
  )
}
