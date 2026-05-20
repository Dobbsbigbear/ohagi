import { type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/useAuthStore'
import { ForbiddenPage } from '../../pages/ForbiddenPage'
import type { UserRole } from '../../types'

interface Props {
  requiredRoles: UserRole[]
  children: ReactNode
}

function FullScreenSpinner() {
  return (
    <div
      data-testid="full-screen-spinner"
      className="fixed inset-0 flex items-center justify-center bg-white"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-primary" />
    </div>
  )
}

export function ProtectedRoute({ requiredRoles, children }: Props) {
  const { isInitialized, firebaseUser, appUser } = useAuthStore()

  if (!isInitialized || (firebaseUser && !appUser)) {
    return <FullScreenSpinner />
  }

  if (!firebaseUser) {
    return <Navigate to="/login" replace />
  }

  if (!requiredRoles.includes(appUser!.role)) {
    return <ForbiddenPage />
  }

  return <>{children}</>
}
