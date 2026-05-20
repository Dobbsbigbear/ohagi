import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { UserService } from '../services/UserService'
import { useAuthStore } from '../stores/useAuthStore'
import { useUIStore } from '../stores/useUIStore'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
import type { AppUser, UserRole } from '../types'

const ROLE_LABELS: Record<UserRole, string> = {
  viewer: '閲覧者',
  poster: '投稿者',
  admin: '管理者',
}

const ALL_ROLES: UserRole[] = ['viewer', 'poster', 'admin']

export function AdminUsersPage() {
  const appUser = useAuthStore((s) => s.appUser)
  const showConfirm = useUIStore((s) => s.showConfirm)
  const showToast = useUIStore((s) => s.showToast)

  const [users, setUsers] = useState<AppUser[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    UserService.getAllUsers()
      .then(setUsers)
      .catch(() => setError('ユーザー一覧の取得に失敗しました'))
      .finally(() => setIsLoading(false))
  }, [])

  const handleRoleChange = async (uid: string, newRole: UserRole) => {
    const prev = users.find((u) => u.uid === uid)
    if (!prev) return

    setUsers((current) =>
      current.map((u) => (u.uid === uid ? { ...u, role: newRole } : u))
    )

    try {
      await UserService.updateRole(uid, newRole)
    } catch {
      setUsers((current) =>
        current.map((u) => (u.uid === uid ? { ...u, role: prev.role } : u))
      )
      showToast('ロールの変更に失敗しました', 'error')
    }
  }

  const handleDelete = (uid: string) => {
    showConfirm('このユーザーを削除しますか？', async () => {
      try {
        await UserService.deleteUser(uid)
        setUsers((current) => current.filter((u) => u.uid !== uid))
      } catch {
        showToast('ユーザーの削除に失敗しました', 'error')
      }
    })
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4">
        <p className="text-red-500">{error}</p>
      </div>
    )
  }

  return (
    <div className="p-4" data-testid="admin-users-page">
      <h1 className="mb-4 text-xl font-bold text-gray-800">ユーザー管理</h1>

      <div className="flex flex-col gap-3">
        {users.map((user) => {
          const isSelf = user.uid === appUser?.uid
          return (
            <div
              key={user.uid}
              data-testid={`user-card-${user.uid}`}
              className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium text-gray-800">{user.nickname}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>

              <select
                data-testid={`role-select-${user.uid}`}
                value={user.role}
                onChange={(e) => void handleRoleChange(user.uid, e.target.value as UserRole)}
                disabled={isSelf}
                aria-label={`${user.nickname}のロール`}
                className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {ALL_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </select>

              <button
                data-testid={`delete-user-button-${user.uid}`}
                onClick={() => handleDelete(user.uid)}
                disabled={isSelf}
                aria-label={`${user.nickname}を削除`}
                className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={18} />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
