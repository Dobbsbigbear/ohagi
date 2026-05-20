import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LikeButton } from '../LikeButton'
import { LikeService } from '../../../services/LikeService'
import { useUIStore } from '../../../stores/useUIStore'

vi.mock('../../../services/LikeService')

const mockLikeService = vi.mocked(LikeService)

const renderButton = (recordId = 1) => render(<LikeButton recordId={recordId} />)

describe('LikeButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useUIStore.setState({ toast: null, confirmDialog: null, activePhotoId: null })
    mockLikeService.getLikeCount.mockResolvedValue(5)
    mockLikeService.hasLikedInSession.mockReturnValue(false)
    mockLikeService.markLikedInSession.mockImplementation(() => {})
    mockLikeService.increment.mockResolvedValue(6)
  })

  describe('初期表示', () => {
    it('マウント時に getLikeCount を呼ぶ', async () => {
      renderButton(1)
      await waitFor(() => {
        expect(mockLikeService.getLikeCount).toHaveBeenCalledWith(1)
      })
    })

    it('Firestore から取得したカウントを表示する', async () => {
      renderButton(1)
      await waitFor(() => {
        expect(screen.getByTestId('like-count-1').textContent).toBe('5')
      })
    })

    it('hasLikedInSession が false の場合 aria-pressed=false', async () => {
      renderButton(1)
      await waitFor(() => {
        expect(screen.getByTestId('like-button-1')).toHaveAttribute('aria-pressed', 'false')
      })
    })

    it('hasLikedInSession が true の場合 aria-pressed=true かつ disabled', async () => {
      mockLikeService.hasLikedInSession.mockReturnValue(true)
      renderButton(1)
      await waitFor(() => {
        const btn = screen.getByTestId('like-button-1')
        expect(btn).toHaveAttribute('aria-pressed', 'true')
        expect(btn).toBeDisabled()
      })
    })
  })

  describe('いいねクリック（未いいね状態）', () => {
    it('クリックで increment が呼ばれる', async () => {
      const user = userEvent.setup()
      renderButton(1)
      await waitFor(() => screen.getByTestId('like-button-1'))
      await user.click(screen.getByTestId('like-button-1'))
      expect(mockLikeService.increment).toHaveBeenCalledWith(1)
    })

    it('クリック後にカウントが更新される', async () => {
      const user = userEvent.setup()
      renderButton(1)
      await waitFor(() => screen.getByTestId('like-count-1'))
      await user.click(screen.getByTestId('like-button-1'))
      await waitFor(() => {
        expect(screen.getByTestId('like-count-1').textContent).toBe('6')
      })
    })

    it('クリック後に markLikedInSession が呼ばれる', async () => {
      const user = userEvent.setup()
      renderButton(1)
      await waitFor(() => screen.getByTestId('like-button-1'))
      await user.click(screen.getByTestId('like-button-1'))
      await waitFor(() => {
        expect(mockLikeService.markLikedInSession).toHaveBeenCalledWith(1)
      })
    })

    it('クリック後はボタンが disabled になる', async () => {
      const user = userEvent.setup()
      renderButton(1)
      await waitFor(() => screen.getByTestId('like-button-1'))
      await user.click(screen.getByTestId('like-button-1'))
      await waitFor(() => {
        expect(screen.getByTestId('like-button-1')).toBeDisabled()
      })
    })
  })

  describe('エラーハンドリング', () => {
    it('increment が失敗した場合トーストを表示する', async () => {
      const user = userEvent.setup()
      mockLikeService.increment.mockRejectedValue(new Error('network error'))
      renderButton(1)
      await waitFor(() => screen.getByTestId('like-button-1'))
      await user.click(screen.getByTestId('like-button-1'))
      await waitFor(() => {
        const toast = useUIStore.getState().toast
        expect(toast?.message).toBe('いいねに失敗しました')
        expect(toast?.type).toBe('error')
      })
    })

    it('increment が失敗した場合 liked は false のままでカウントも変わらない', async () => {
      const user = userEvent.setup()
      mockLikeService.increment.mockRejectedValue(new Error('network error'))
      renderButton(1)
      await waitFor(() => screen.getByTestId('like-count-1'))
      await user.click(screen.getByTestId('like-button-1'))
      await waitFor(() => useUIStore.getState().toast)
      expect(screen.getByTestId('like-count-1').textContent).toBe('5')
      expect(screen.getByTestId('like-button-1')).not.toBeDisabled()
    })
  })

  describe('Fail-Safe: getLikeCount エラー', () => {
    it('getLikeCount が失敗した場合カウント 0 を表示する', async () => {
      mockLikeService.getLikeCount.mockRejectedValue(new Error('network'))
      renderButton(1)
      await waitFor(() => {
        expect(screen.getByTestId('like-count-1').textContent).toBe('0')
      })
    })
  })
})
