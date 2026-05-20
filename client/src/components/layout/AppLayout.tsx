import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { Toast } from '../ui/Toast'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { NicknameSetupModal } from '../features/NicknameSetupModal'
import { checkStorageQuota } from '../../utils/storageMonitor'
import { useUIStore } from '../../stores/useUIStore'
import { useAuthStore } from '../../stores/useAuthStore'

export function AppLayout() {
  const showToast = useUIStore((s) => s.showToast)
  const { initialize, isInitialized, firebaseUser, appUser } = useAuthStore()
  const [showNicknameModal, setShowNicknameModal] = useState(false)

  useEffect(() => {
    const unsubscribe = initialize()
    return unsubscribe
  }, [initialize])

  useEffect(() => {
    setShowNicknameModal(isInitialized && firebaseUser !== null && appUser === null)
  }, [isInitialized, firebaseUser, appUser])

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
      {showNicknameModal && (
        <NicknameSetupModal onComplete={() => setShowNicknameModal(false)} />
      )}
    </div>
  )
}
