import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { BottomNav } from '../BottomNav'
import { useAuthStore } from '../../../stores/useAuthStore'
import type { AppUser } from '../../../types'

vi.mock('../../../stores/useAuthStore')

const mockUseAuthStore = vi.mocked(useAuthStore)

const posterUser: AppUser = {
  uid: 'poster-uid',
  nickname: 'ポスター',
  email: 'poster@example.com',
  role: 'poster',
  createdAt: '2026-01-01T00:00:00Z',
}

const adminUser: AppUser = {
  uid: 'admin-uid',
  nickname: '管理者',
  email: 'admin@example.com',
  role: 'admin',
  createdAt: '2026-01-01T00:00:00Z',
}

const viewerUser: AppUser = {
  uid: 'viewer-uid',
  nickname: '閲覧者',
  email: 'viewer@example.com',
  role: 'viewer',
  createdAt: '2026-01-01T00:00:00Z',
}

const mockSignOut = vi.fn()

function setupStore(appUser: AppUser | null) {
  mockUseAuthStore.mockImplementation((selector: (s: unknown) => unknown) => {
    const state = { appUser, signOut: mockSignOut }
    return selector ? selector(state) : state
  })
}

const renderWithRouter = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <BottomNav />
    </MemoryRouter>,
  )

describe('BottomNav', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('poster/admin ユーザー（isPoster = true）', () => {
    beforeEach(() => {
      setupStore(posterUser)
    })

    it('6つのナビゲーション要素が表示される', () => {
      renderWithRouter('/')
      const nav = screen.getByRole('navigation', { name: 'メインナビゲーション' })
      const links = nav.querySelectorAll('a')
      expect(links).toHaveLength(5)
      expect(screen.getByTestId('nav-logout')).toBeDefined()
    })

    it('記録を追加タブ（nav-record）が表示される', () => {
      renderWithRouter('/')
      expect(screen.getByTestId('nav-record')).toBeDefined()
    })

    it('ログインタブ（nav-login）は表示されない', () => {
      renderWithRouter('/')
      expect(screen.queryByTestId('nav-login')).toBeNull()
    })

    it('ログアウトボタン（nav-logout）が表示される', () => {
      renderWithRouter('/')
      expect(screen.getByTestId('nav-logout')).toBeDefined()
    })

    it('ホームタブが / でアクティブになる', () => {
      renderWithRouter('/')
      expect(screen.getByTestId('nav-home')).toHaveAttribute('aria-current', 'page')
    })

    it('記録タブが /record でアクティブになる', () => {
      renderWithRouter('/record')
      expect(screen.getByTestId('nav-record')).toHaveAttribute('aria-current', 'page')
    })
  })

  describe('admin ユーザー（isPoster = true）', () => {
    beforeEach(() => {
      setupStore(adminUser)
    })

    it('記録を追加タブが表示される', () => {
      renderWithRouter('/')
      expect(screen.getByTestId('nav-record')).toBeDefined()
    })

    it('ログアウトボタンが表示される', () => {
      renderWithRouter('/')
      expect(screen.getByTestId('nav-logout')).toBeDefined()
    })
  })

  describe('viewer ユーザー（isPoster = false）', () => {
    beforeEach(() => {
      setupStore(viewerUser)
    })

    it('5つのナビゲーションリンクが表示される', () => {
      renderWithRouter('/')
      const nav = screen.getByRole('navigation', { name: 'メインナビゲーション' })
      const links = nav.querySelectorAll('a')
      expect(links).toHaveLength(5)
    })

    it('ログインタブ（nav-login）が表示される', () => {
      renderWithRouter('/')
      expect(screen.getByTestId('nav-login')).toBeDefined()
    })

    it('記録を追加タブ（nav-record）は表示されない', () => {
      renderWithRouter('/')
      expect(screen.queryByTestId('nav-record')).toBeNull()
    })

    it('ログアウトボタン（nav-logout）は表示されない', () => {
      renderWithRouter('/')
      expect(screen.queryByTestId('nav-logout')).toBeNull()
    })
  })

  describe('未ログイン（appUser = null）', () => {
    beforeEach(() => {
      setupStore(null)
    })

    it('ログインタブ（nav-login）が表示される', () => {
      renderWithRouter('/')
      expect(screen.getByTestId('nav-login')).toBeDefined()
    })

    it('ログアウトボタン（nav-logout）は表示されない', () => {
      renderWithRouter('/')
      expect(screen.queryByTestId('nav-logout')).toBeNull()
    })
  })

  describe('共通タブ', () => {
    beforeEach(() => {
      setupStore(null)
    })

    it('グラフタブが /graph でアクティブになる', () => {
      renderWithRouter('/graph')
      expect(screen.getByTestId('nav-graph')).toHaveAttribute('aria-current', 'page')
    })

    it('タイムラインタブが /timeline でアクティブになる', () => {
      renderWithRouter('/timeline')
      expect(screen.getByTestId('nav-timeline')).toHaveAttribute('aria-current', 'page')
    })

    it('写真タブが /photos でアクティブになる', () => {
      renderWithRouter('/photos')
      expect(screen.getByTestId('nav-photos')).toHaveAttribute('aria-current', 'page')
    })
  })
})
