import { Toaster as Sonner, type ToasterProps } from 'sonner'
import { useTheme } from '@/hooks/useTheme'

export default function Toaster(props: ToasterProps) {
  const { resolvedTheme } = useTheme()

  return (
    <Sonner
      theme={resolvedTheme}
      position="bottom-center"
      offset={{ bottom: 'calc(5rem + env(safe-area-inset-bottom))' }}
      toastOptions={{
        classNames: {
          toast: 'rounded-xl! bg-shell! text-shell-foreground! ring-1! ring-shell-foreground/10! border-0! shadow-lg! font-sans! text-sm!',
          description: 'text-shell-muted!',
          actionButton: 'bg-shell-raised! text-shell-foreground! rounded-md! font-medium!',
          error: 'bg-destructive-emphasis! text-white!',
        },
      }}
      {...props}
    />
  )
}
