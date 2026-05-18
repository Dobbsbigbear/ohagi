import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { Toast } from '../ui/Toast'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { checkStorageQuota } from '../../utils/storageMonitor'
import { useUIStore } from '../../stores/useUIStore'

export function AppLayout() {
  const showToast = useUIStore((s) => s.showToast)

  useEffect(() => {
    checkStorageQuota().then((status) => {
      if (status.isWarning && status.usageRatio !== undefined) {
        const pct = Math.round(status.usageRatio * 100)
        showToast(
          `ストレージの空きが少なくなっています（使用率: ${pct}%）。古い記録や写真の削除をご検討ください。`,
          'info',
        )
      }
    })
  }, [showToast])

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <main className="flex-1 overflow-y-auto pb-16">
        <Outlet />
      </main>
      <BottomNav />
      <Toast />
      <ConfirmDialog />
    </div>
  )
}
