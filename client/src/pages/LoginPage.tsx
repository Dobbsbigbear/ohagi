import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/useAuthStore'

function mapFirebaseError(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    switch ((error as { code: string }).code) {
      case 'auth/popup-blocked':
        return 'ポップアップがブロックされました。ブラウザの設定を確認してください。'
      case 'auth/popup-closed-by-user':
        return 'ログインをキャンセルしました。'
      case 'auth/network-request-failed':
        return 'ネットワークエラーが発生しました。接続を確認してください。'
      default:
        return 'ログインに失敗しました。もう一度お試しください。'
    }
  }
  return 'ログインに失敗しました。もう一度お試しください。'
}

export function LoginPage() {
  const navigate = useNavigate()
  const { signInWithGoogle, signInWithYahoo, isLoading } = useAuthStore()
  const [error, setError] = useState<string | null>(null)

  const handleGoogleLogin = async () => {
    setError(null)
    try {
      await signInWithGoogle()
      navigate('/')
    } catch (e) {
      setError(mapFirebaseError(e))
    }
  }

  const handleYahooLogin = async () => {
    setError(null)
    try {
      await signInWithYahoo()
      navigate('/')
    } catch (e) {
      setError(mapFirebaseError(e))
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-2xl font-bold text-gray-800">おはぎ成長記録</h1>
      <p className="text-sm text-gray-500">ログインしてください</p>

      {error && (
        <p
          role="alert"
          data-testid="login-error-message"
          className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      <div className="flex w-full max-w-xs flex-col gap-3">
        <button
          data-testid="login-google-button"
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50"
        >
          Google でログイン
        </button>

        <button
          data-testid="login-yahoo-button"
          onClick={handleYahooLogin}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-3 text-sm font-medium text-white shadow-sm hover:bg-red-600 disabled:opacity-50"
        >
          Yahoo! でログイン
        </button>
      </div>

      {isLoading && (
        <div
          data-testid="login-loading-spinner"
          className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-primary"
        />
      )}
    </div>
  )
}
