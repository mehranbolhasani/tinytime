import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import TimerWidget from '../TimerWidget'

const mocks = vi.hoisted(() => ({
  activeEntry: {
    id: 'entry-1',
    description: 'Original',
    project_id: null,
    projects: null,
    started_at: '2026-07-29T09:00:00.000Z',
    stopped_at: null,
    duration_seconds: null,
  },
  startTimer: vi.fn(),
  stopTimer: vi.fn(),
  updateRunningEntry: vi.fn(() => Promise.resolve(true)),
}))

vi.mock('@/hooks/useProjects', () => ({
  useProjects: () => ({ projects: [], isLoading: false }),
}))

vi.mock('@/contexts/TimerContext', () => ({
  useTimerContext: () => ({ isRunning: true, activeEntry: mocks.activeEntry }),
}))

vi.mock('@/hooks/useTimerControlActions', () => ({
  useTimerControlActions: () => ({
    isSubmitting: false,
    error: '',
    startTimer: mocks.startTimer,
    stopTimer: mocks.stopTimer,
    updateRunningEntry: mocks.updateRunningEntry,
  }),
}))

vi.mock('@/hooks/useElapsedSeconds', () => ({ useElapsedSeconds: () => 0 }))
vi.mock('@/components/projects/ProjectSelect', () => ({
  default: () => <div data-testid="project-select" />,
}))

describe('TimerWidget running composer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('saves the description on Enter without stopping the timer', () => {
    render(<TimerWidget />)
    const input = screen.getByLabelText('Running entry description')
    input.focus()

    fireEvent.change(input, { target: { value: 'Updated' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(input).not.toHaveFocus()
    expect(mocks.stopTimer).not.toHaveBeenCalled()
    expect(mocks.updateRunningEntry).toHaveBeenCalledWith({ description: 'Updated' })
  })

  it('reverts the description on Escape without saving', () => {
    render(<TimerWidget />)
    const input = screen.getByLabelText('Running entry description')
    input.focus()

    fireEvent.change(input, { target: { value: 'Changed' } })
    fireEvent.keyDown(input, { key: 'Escape' })

    expect(mocks.updateRunningEntry).not.toHaveBeenCalled()
    expect(input).toHaveValue('Original')
  })
})
