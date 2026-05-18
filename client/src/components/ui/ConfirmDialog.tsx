import { useEffect, useRef } from 'react'
import { useUIStore } from '../../stores/useUIStore'

export function ConfirmDialog() {
  const confirmDialog = useUIStore((s) => s.confirmDialog)
  const closeConfirm = useUIStore((s) => s.closeConfirm)
  const confirmBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (confirmDialog) {
      confirmBtnRef.current?.focus()
    }
  }, [confirmDialog])

  useEffect(() => {
    if (!confirmDialog) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeConfirm()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [confirmDialog, closeConfirm])

  if (!confirmDialog) return null

  const handleConfirm = () => {
    confirmDialog.onConfirm()
    closeConfirm()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      data-testid="confirm-dialog"
    >
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
        <p id="confirm-dialog-title" className="text-base font-medium text-gray-800">
          {confirmDialog.message}
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button
            onClick={closeConfirm}
            data-testid="confirm-dialog-cancel"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            キャンセル
          </button>
          <button
            ref={confirmBtnRef}
            onClick={handleConfirm}
            data-testid="confirm-dialog-ok"
            className="rounded-lg bg-red-500 px-4 py-2 text-sm text-white hover:bg-red-600"
          >
            削除する
          </button>
        </div>
      </div>
    </div>
  )
}
