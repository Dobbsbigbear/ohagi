import { useState } from 'react'
import { useAuthStore } from '../../stores/useAuthStore'
import { UserService } from '../../services/UserService'

interface Props {
  onComplete: () => void
}

function validateNickname(value: string): string | null {
  if (!value.trim()) return 'ニックネームを入力してください'
  if (value.length > 20) return 'ニックネームは20文字以内で入力してください'
  if (!/^[a-zA-Z0-9ぁ-ゖァ-ヺ一-鿿]+$/.test(value))
    return 'ニックネームに記号は使用できません'
  return null
}

export function NicknameSetupModal({ onComplete }: Props) {
  const { firebaseUser, setAppUser } = useAuthStore()
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const validationError = validateNickname(nickname)
    if (validationError) {
      setError(validationError)
      return
    }
    if (!firebaseUser) return

    setIsSubmitting(true)
    setError(null)
    try {
      const isFirst = await UserService.isFirstUser()
      const role = isFirst ? 'admin' : ('viewer' as const)
      const now = new Date().toISOString()
      const newUser = {
        uid: firebaseUser.uid,
        nickname,
        email: firebaseUser.email ?? '',
        role,
        createdAt: now,
      }
      await UserService.createUser(firebaseUser.uid, {
        nickname,
        email: firebaseUser.email ?? '',
        role,
        createdAt: now,
      })
      setAppUser(newUser)
      onComplete()
    } catch {
      setError('設定に失敗しました。もう一度お試しください。')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      data-testid="nickname-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div
        data-testid="nickname-modal"
        className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 className="mb-1 text-lg font-bold text-gray-800">ニックネームを設定</h2>
        <p className="mb-4 text-sm text-gray-500">アプリ内で使用するニックネームを入力してください</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            data-testid="nickname-input"
            type="text"
            value={nickname}
            onChange={(e) => {
              setNickname(e.target.value)
              setError(null)
            }}
            placeholder="ニックネーム（1〜20文字）"
            maxLength={20}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />

          {error && (
            <p
              role="alert"
              data-testid="nickname-error-message"
              className="text-xs text-red-500"
            >
              {error}
            </p>
          )}

          <button
            data-testid="nickname-submit-button"
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-primary py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
          >
            {isSubmitting ? '設定中...' : '設定する'}
          </button>
        </form>
      </div>
    </div>
  )
}
