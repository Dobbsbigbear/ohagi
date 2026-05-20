import { Link, useLocation } from 'react-router-dom'
import { House, PlusCircle, BarChart2, List, Images, LogIn, LogOut } from 'lucide-react'
import type { ReactNode } from 'react'
import { useAuthStore } from '../../stores/useAuthStore'

interface TabConfig {
  path: string
  label: string
  icon: ReactNode
  testId: string
}

const BASE_TABS: TabConfig[] = [
  { path: '/',         label: 'ホーム',       icon: <House size={22} />,    testId: 'nav-home' },
  { path: '/graph',    label: 'グラフ',       icon: <BarChart2 size={22} />, testId: 'nav-graph' },
  { path: '/timeline', label: 'タイムライン', icon: <List size={22} />,      testId: 'nav-timeline' },
  { path: '/photos',   label: '写真',         icon: <Images size={22} />,   testId: 'nav-photos' },
]

export function BottomNav() {
  const { pathname } = useLocation()
  const { appUser, signOut } = useAuthStore()
  const isPoster = appUser?.role === 'poster' || appUser?.role === 'admin'

  return (
    <nav
      aria-label="メインナビゲーション"
      className="fixed bottom-0 left-0 right-0 z-10 flex h-16 border-t border-gray-200 bg-white"
    >
      {/* ホーム */}
      <Link
        to="/"
        data-testid="nav-home"
        aria-current={pathname === '/' ? 'page' : undefined}
        className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs transition-colors ${
          pathname === '/' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        <House size={22} />
        <span>ホーム</span>
      </Link>

      {/* 記録を追加（poster/admin）or ログイン（viewer/未ログイン） */}
      {isPoster ? (
        <Link
          to="/record"
          data-testid="nav-record"
          aria-current={pathname === '/record' ? 'page' : undefined}
          className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs transition-colors ${
            pathname === '/record' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <PlusCircle size={22} />
          <span>記録を追加</span>
        </Link>
      ) : (
        <Link
          to="/login"
          data-testid="nav-login"
          aria-current={pathname === '/login' ? 'page' : undefined}
          className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs transition-colors ${
            pathname === '/login' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <LogIn size={22} />
          <span>ログイン</span>
        </Link>
      )}

      {/* グラフ */}
      <Link
        to="/graph"
        data-testid="nav-graph"
        aria-current={pathname === '/graph' ? 'page' : undefined}
        className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs transition-colors ${
          pathname === '/graph' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        <BarChart2 size={22} />
        <span>グラフ</span>
      </Link>

      {/* タイムライン */}
      <Link
        to="/timeline"
        data-testid="nav-timeline"
        aria-current={pathname === '/timeline' ? 'page' : undefined}
        className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs transition-colors ${
          pathname === '/timeline' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        <List size={22} />
        <span>タイムライン</span>
      </Link>

      {/* 写真 */}
      <Link
        to="/photos"
        data-testid="nav-photos"
        aria-current={pathname === '/photos' ? 'page' : undefined}
        className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs transition-colors ${
          pathname === '/photos' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        <Images size={22} />
        <span>写真</span>
      </Link>

      {/* ログアウト（poster/admin のみ） */}
      {isPoster && (
        <button
          onClick={() => void signOut()}
          data-testid="nav-logout"
          className="flex flex-1 flex-col items-center justify-center gap-0.5 text-xs text-gray-500 transition-colors hover:text-gray-700"
        >
          <LogOut size={22} />
          <span>ログアウト</span>
        </button>
      )}
    </nav>
  )
}
