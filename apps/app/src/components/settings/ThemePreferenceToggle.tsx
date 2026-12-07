import { Button } from '@/components/ui/button'
import type { ThemePreference } from '@/types'

interface ThemePreferenceToggleProps {
  preference: ThemePreference
  options: ThemePreference[]
  onChange: (option: ThemePreference) => void
}

export default function ThemePreferenceToggle({
  preference,
  options,
  onChange,
}: ThemePreferenceToggleProps) {
  return (
    <div className="rounded-xl bg-shell-raised/60 p-1">
      <div className="grid grid-cols-3 gap-1">
        {options.map((option) => (
          <Button
            key={option}
            type="button"
            variant={preference === option ? 'shell' : 'ghost'}
            size="sm"
            onClick={() => onChange(option)}
            className="h-auto px-2 py-2 text-xs capitalize text-shell-foreground hover:bg-shell-raised"
          >
            {option}
          </Button>
        ))}
      </div>
    </div>
  )
}
