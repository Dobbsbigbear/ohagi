import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AdminUsersPage } from '../AdminUsersPage'
import { UserService } from '../../services/UserService'
import { useAuthStore } from '../../stores/useAuthStore'
import { useUIStore } from '../../stores/useUIStore'
import type { AppUser } from '../../types'

vi.mock('../../services/UserService')
vi.mock('../../stores/useAuthStore')

const mockUseAuthStore = vi.mocked(useAuthStore)
const mockUserService = vi.mocked(UserService)

const adminUser: AppUser = {
  uid: 'admin-uid',
  nickname: '管理者',
  email: 'admin@example.com',
  role: 'admin',
  createdAt: '2026-01-01T00:00:00Z',
}

const posterUser: AppUser = {
  uid: 'poster-uid',
  nickname: 'ポスター',
  email: 'poster@example.com',
  role: 'poster',
  createdAt: '2026-01-01T00:00:00Z',
}

const viewerUser: AppUser = {
  uid: 'viewer-uid',
  nickname: '閲覧者',
  email: 'viewer@example.com',
  role: 'viewer',
  createdAt: '2026-01-01T00:00:00Z',
}

const allUsers = [adminUser, posterUser, viewerUser]

function setupAuthStore(appUser: AppUser) {
  mockUseAuthStore.mockImplementation((selector: (s: unknown) => unknown) => {
    const state = { appUser }
    return selector ? selector(state) : state
  })
}

const renderPage = () =>
  render(
    <MemoryRouter>
      <AdminUsersPage />
    </MemoryRouter>,
  )

describe('AdminUsersPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useUIStore.setState({ confirmDialog: null, toast: null, activePhotoId: null })
    setupAuthStore(adminUser)
    mockUserService.getAllUsers.mockResolvedValue(allUsers)
    mockUserService.updateRole.mockResolvedValue()
    mockUserService.deleteUser.mockResolvedValue()
  })

  describe('ユーザー一覧表示', () => {
    it('ページが正常に表示される', async () => {
      renderPage()
      await waitFor(() => {
        expect(screen.getByTestId('admin-users-page')).toBeInTheDocument()
      })
    })

    it('全ユーザーのカードが表示される', async () => {
      renderPage()
      await waitFor(() => {
        expect(screen.getByTestId('user-card-admin-uid')).toBeInTheDocument()
        expect(screen.getByTestId('user-card-poster-uid')).toBeInTheDocument()
        expect(screen.getByTestId('user-card-viewer-uid')).toBeInTheDocument()
      })
    })

    it('ユーザー名が表示される', async () => {
      renderPage()
      await waitFor(() => {
        // nickname は <p> 要素で表示される（ロール選択の option 要素とは別）
        const cards = [
          screen.getByTestId('user-card-admin-uid'),
          screen.getByTestId('user-card-poster-uid'),
          screen.getByTestId('user-card-viewer-uid'),
        ]
        expect(cards[0].querySelector('p.font-medium')?.textContent).toBe('管理者')
        expect(cards[1].querySelector('p.font-medium')?.textContent).toBe('ポスター')
        expect(cards[2].querySelector('p.font-medium')?.textContent).toBe('閲覧者')
      })
    })

    it('各ユーザーのロール選択が表示される', async () => {
      renderPage()
      await waitFor(() => {
        expect(screen.getByTestId('role-select-admin-uid')).toBeInTheDocument()
        expect(screen.getByTestId('role-select-poster-uid')).toBeInTheDocument()
        expect(screen.getByTestId('role-select-viewer-uid')).toBeInTheDocument()
      })
    })
  })

  describe('自己保護パターン（SECURITY-09）', () => {
    it('自分自身のロール選択は disabled になる', async () => {
      renderPage()
      await waitFor(() => {
        expect(screen.getByTestId('role-select-admin-uid')).toBeDisabled()
      })
    })

    it('自分自身の削除ボタンは disabled になる', async () => {
      renderPage()
      await waitFor(() => {
        expect(screen.getByTestId('delete-user-button-admin-uid')).toBeDisabled()
      })
    })

    it('他のユーザーのロール選択は enabled になる', async () => {
      renderPage()
      await waitFor(() => {
        expect(screen.getByTestId('role-select-poster-uid')).not.toBeDisabled()
        expect(screen.getByTestId('role-select-viewer-uid')).not.toBeDisabled()
      })
    })

    it('他のユーザーの削除ボタンは enabled になる', async () => {
      renderPage()
      await waitFor(() => {
        expect(screen.getByTestId('delete-user-button-poster-uid')).not.toBeDisabled()
        expect(screen.getByTestId('delete-user-button-viewer-uid')).not.toBeDisabled()
      })
    })
  })

  describe('ロール変更（楽観的 UI 更新）', () => {
    it('ロール変更 select の値が変わると UserService.updateRole が呼ばれる', async () => {
      const user = userEvent.setup()
      renderPage()
      await waitFor(() => screen.getByTestId('role-select-poster-uid'))

      await user.selectOptions(screen.getByTestId('role-select-poster-uid'), 'admin')
      expect(mockUserService.updateRole).toHaveBeenCalledWith('poster-uid', 'admin')
    })

    it('ロール変更が失敗したときトーストを表示し元に戻す', async () => {
      const user = userEvent.setup()
      mockUserService.updateRole.mockRejectedValue(new Error('network error'))
      renderPage()
      await waitFor(() => screen.getByTestId('role-select-poster-uid'))

      await user.selectOptions(screen.getByTestId('role-select-poster-uid'), 'admin')

      await waitFor(() => {
        const toast = useUIStore.getState().toast
        expect(toast?.message).toBe('ロールの変更に失敗しました')
        expect(toast?.type).toBe('error')
      })

      await waitFor(() => {
        const select = screen.getByTestId('role-select-poster-uid') as HTMLSelectElement
        expect(select.value).toBe('poster')
      })
    })
  })

  describe('ユーザー削除', () => {
    it('削除ボタンクリックで ConfirmDialog が表示される', async () => {
      const user = userEvent.setup()
      renderPage()
      await waitFor(() => screen.getByTestId('delete-user-button-viewer-uid'))

      await user.click(screen.getByTestId('delete-user-button-viewer-uid'))

      expect(useUIStore.getState().confirmDialog).not.toBeNull()
    })

    it('確認後にユーザーが一覧から除去される', async () => {
      const user = userEvent.setup()
      renderPage()
      await waitFor(() => screen.getByTestId('user-card-viewer-uid'))

      await user.click(screen.getByTestId('delete-user-button-viewer-uid'))

      const { onConfirm } = useUIStore.getState().confirmDialog!
      await onConfirm()

      await waitFor(() => {
        expect(screen.queryByTestId('user-card-viewer-uid')).not.toBeInTheDocument()
      })
      expect(mockUserService.deleteUser).toHaveBeenCalledWith('viewer-uid')
    })

    it('削除が失敗したときトーストを表示する', async () => {
      const user = userEvent.setup()
      mockUserService.deleteUser.mockRejectedValue(new Error('network error'))
      renderPage()
      await waitFor(() => screen.getByTestId('delete-user-button-viewer-uid'))

      await user.click(screen.getByTestId('delete-user-button-viewer-uid'))

      const { onConfirm } = useUIStore.getState().confirmDialog!
      await onConfirm()

      await waitFor(() => {
        const toast = useUIStore.getState().toast
        expect(toast?.message).toBe('ユーザーの削除に失敗しました')
        expect(toast?.type).toBe('error')
      })
    })
  })

  describe('エラー状態', () => {
    it('getAllUsers が失敗したときエラーメッセージを表示する', async () => {
      mockUserService.getAllUsers.mockRejectedValue(new Error('fetch error'))
      renderPage()
      await waitFor(() => {
        expect(screen.getByText('ユーザー一覧の取得に失敗しました')).toBeInTheDocument()
      })
    })
  })
})
