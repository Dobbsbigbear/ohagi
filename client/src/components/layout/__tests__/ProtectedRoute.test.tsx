import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '../ProtectedRoute'
import { useAuthStore } from '../../../stores/useAuthStore'
import type { AppUser } from '../../../types'

vi.mock('../../../stores/useAuthStore')

const viewerUser: AppUser = {
  uid: 'v-uid',
  nickname: '閲覧者',
  email: 'viewer@example.com',
  role: 'viewer',
  createdAt: '2026-01-01T00:00:00Z',
}

const posterUser: AppUser = { ...viewerUser, uid: 'p-uid', role: 'poster' }

function renderProtected(requiredRoles: AppUser['role'][], storeState: Partial<ReturnType<typeof useAuthStore>>) {
  vi.mocked(useAuthStore).mockReturnValue(storeState as never)

  return render(
    <MemoryRouter initialEntries={['/protected']}>
      <Routes>
        <Route path="/login" element={<div data-testid="login-page">ログインページ</div>} />
        <Route
          path="/protected"
          element={
            <ProtectedRoute requiredRoles={requiredRoles}>
              <div data-testid="protected-content">保護されたコンテンツ</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('ProtectedRoute', () => {
  it('isInitialized=false のとき全画面スピナーを表示する', () => {
    renderProtected(['poster'], {
      isInitialized: false,
      firebaseUser: null,
      appUser: null,
    })
    expect(screen.getByTestId('full-screen-spinner')).toBeInTheDocument()
  })

  it('未ログイン時は /login へリダイレクトする', () => {
    renderProtected(['poster'], {
      isInitialized: true,
      firebaseUser: null,
      appUser: null,
    })
    expect(screen.getByTestId('login-page')).toBeInTheDocument()
  })

  it('ロールが不足している場合は ForbiddenPage を表示する', () => {
    renderProtected(['poster', 'admin'], {
      isInitialized: true,
      firebaseUser: { uid: viewerUser.uid } as never,
      appUser: viewerUser,
    })
    expect(screen.getByTestId('forbidden-page')).toBeInTheDocument()
  })

  it('ロールが一致する場合は children をレンダリングする', () => {
    renderProtected(['poster', 'admin'], {
      isInitialized: true,
      firebaseUser: { uid: posterUser.uid } as never,
      appUser: posterUser,
    })
    expect(screen.getByTestId('protected-content')).toBeInTheDocument()
  })

  it('firebaseUser 存在・appUser null のとき（appUser取得中）スピナーを表示する', () => {
    renderProtected(['poster'], {
      isInitialized: true,
      firebaseUser: { uid: 'uid' } as never,
      appUser: null,
    })
    expect(screen.getByTestId('full-screen-spinner')).toBeInTheDocument()
  })
})
