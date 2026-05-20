import { useNavigate } from 'react-router-dom'

export function ForbiddenPage() {
  const navigate = useNavigate()

  return (
    <div
      data-testid="forbidden-page"
      className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center"
    >
      <p className="text-5xl font-bold text-gray-300">403</p>
      <h1 className="text-xl font-semibold text-gray-800">アクセス権限がありません</h1>
      <p className="text-sm text-gray-500">このページを表示する権限がありません。</p>
      <button
        data-testid="forbidden-home-button"
        onClick={() => navigate('/')}
        className="mt-2 rounded-lg bg-primary px-6 py-2 text-sm text-white hover:opacity-90"
      >
        ホームへ戻る
      </button>
    </div>
  )
}
