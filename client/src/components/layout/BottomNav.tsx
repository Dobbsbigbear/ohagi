import { Link, useLocation } from 'react-router-dom'
import { House, PlusCircle, BarChart2, List, Images } from 'lucide-react'
import type { ReactNode } from 'react'

interface TabConfig {
  path: string
  label: string
  icon: ReactNode
}

const TABS: TabConfig[] = [
  { path: '/',         label: 'ホーム',       icon: <House size={22} /> },
  { path: '/record',   label: '記録',         icon: <PlusCircle size={22} /> },
  { path: '/graph',    label: 'グラフ',       icon: <BarChart2 size={22} /> },
  { path: '/timeline', label: 'タイムライン', icon: <List size={22} /> },
  { path: '/photos',   label: '写真',         icon: <Images size={22} /> },
]

export function BottomNav() {
  const { pathname } = useLocation()

  return (
    <nav
      aria-label="メインナビゲーション"
      className="fixed bottom-0 left-0 right-0 z-10 flex h-16 border-t border-gray-200 bg-white"
    >
      {TABS.map((tab) => {
        const active = pathname === tab.path
        return (
          <Link
            key={tab.path}
            to={tab.path}
            data-testid={`nav-${tab.path.replace('/', '') || 'home'}`}
            aria-current={active ? 'page' : undefined}
            className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs transition-colors ${
              active ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
