import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { NicknameSetupModal } from '../NicknameSetupModal'
import { useAuthStore } from '../../../stores/useAuthStore'
import { UserService } from '../../../services/UserService'

vi.mock('../../../stores/useAuthStore')
vi.mock('../../../services/UserService', () => ({
  UserService: {
    isFirstUser: vi.fn().mockResolvedValue(false),
    createUser: vi.fn().mockResolvedValue(undefined),
  },
}))

const mockFirebaseUser = { uid: 'test-uid', email: 'test@example.com' }

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(useAuthStore).mockReturnValue({
    firebaseUser: mockFirebaseUser as never,
    setAppUser: vi.fn(),
  } as never)
})

describe('NicknameSetupModal', () => {
  it('モーダルが表示される', () => {
    render(<NicknameSetupModal onComplete={vi.fn()} />)
    expect(screen.getByTestId('nickname-modal')).toBeInTheDocument()
    expect(screen.getByTestId('nickname-input')).toBeInTheDocument()
  })

  it('空のニックネームはバリデーションエラーになる', async () => {
    render(<NicknameSetupModal onComplete={vi.fn()} />)
    fireEvent.click(screen.getByTestId('nickname-submit-button'))

    await waitFor(() => {
      expect(screen.getByTestId('nickname-error-message')).toHaveTextContent(
        'ニックネームを入力してください',
      )
    })
  })

  it('21文字以上はバリデーションエラーになる', async () => {
    render(<NicknameSetupModal onComplete={vi.fn()} />)
    fireEvent.change(screen.getByTestId('nickname-input'), {
      target: { value: 'a'.repeat(21) },
    })
    fireEvent.click(screen.getByTestId('nickname-submit-button'))

    await waitFor(() => {
      expect(screen.getByTestId('nickname-error-message')).toHaveTextContent('20文字以内')
    })
  })

  it('記号を含むニックネームはバリデーションエラーになる', async () => {
    render(<NicknameSetupModal onComplete={vi.fn()} />)
    fireEvent.change(screen.getByTestId('nickname-input'), {
      target: { value: 'test!' },
    })
    fireEvent.click(screen.getByTestId('nickname-submit-button'))

    await waitFor(() => {
      expect(screen.getByTestId('nickname-error-message')).toHaveTextContent('記号は使用できません')
    })
  })

  it('有効なニックネームで送信すると createUser が呼ばれて onComplete が実行される', async () => {
    const onComplete = vi.fn()
    render(<NicknameSetupModal onComplete={onComplete} />)

    fireEvent.change(screen.getByTestId('nickname-input'), {
      target: { value: 'おはぎ好き' },
    })
    fireEvent.click(screen.getByTestId('nickname-submit-button'))

    await waitFor(() => {
      expect(UserService.createUser).toHaveBeenCalledWith(
        'test-uid',
        expect.objectContaining({ nickname: 'おはぎ好き', role: 'viewer' }),
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })
  })

  it('最初のユーザーは admin ロールで作成される', async () => {
    vi.mocked(UserService.isFirstUser).mockResolvedValueOnce(true)
    render(<NicknameSetupModal onComplete={vi.fn()} />)

    fireEvent.change(screen.getByTestId('nickname-input'), {
      target: { value: 'はじめて' },
    })
    fireEvent.click(screen.getByTestId('nickname-submit-button'))

    await waitFor(() => {
      expect(UserService.createUser).toHaveBeenCalledWith(
        'test-uid',
        expect.objectContaining({ role: 'admin' }),
      )
    })
  })
})
