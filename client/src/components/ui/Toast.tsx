import { X } from 'lucide-react'
import { useUIStore } from '../../stores/useUIStore'
import type { ToastType } from '../../types'

const STYLE: Record<ToastType, string> = {
  success: 'bg-green-500',
  error:   'bg-red-500',
  info:    'bg-blue-500',
}

export function Toast() {
  const toast = useUIStore((s) => s.toast)
  const hideToast = useUIStore((s) => s.hideToast)

  if (!toast) return null

  return (
    <div
      role="alert"
      aria-live="polite"
      data-testid="toast"
      className={`fixed left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-3 rounded-lg px-4 py-3 text-sm text-white shadow-lg ${STYLE[toast.type]}`}
    >
      <span>{toast.message}</span>
      <button
        onClick={hideToast}
        aria-label="閉じる"
        data-testid="toast-close"
        className="shrink-0 opacity-80 hover:opacity-100"
      >
        <X size={16} />
      </button>
    </div>
  )
}
