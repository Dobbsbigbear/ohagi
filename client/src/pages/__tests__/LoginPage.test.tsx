import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { LoginPage } from '../LoginPage'
import { useAuthStore } from '../../stores/useAuthStore'

vi.mock('../../stores/useAuthStore')

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return { ...actual, useNavigate: () => mockNavigate }
})

function renderLoginPage() {
  return render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(useAuthStore).mockReturnValue({
    signInWithGoogle: vi.fn().mockResolvedValue(undefined),
    signInWithYahoo: vi.fn().mockResolvedValue(undefined),
    isLoading: false,
  } as never)
})

describe('LoginPage', () => {
  it('Google と Yahoo のログインボタンが表示される', () => {
    renderLoginPage()
    expect(screen.getByTestId('login-google-button')).toBeInTheDocument()
    expect(screen.getByTestId('login-yahoo-button')).toBeInTheDocument()
  })

  it('初期状態ではエラーメッセージが表示されない', () => {
    renderLoginPage()
    expect(screen.queryByTestId('login-error-message')).not.toBeInTheDocument()
  })

  it('Google ログイン成功でルートへリダイレクトする', async () => {
    renderLoginPage()
    fireEvent.click(screen.getByTestId('login-google-button'))
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/'))
  })

  it('ログイン失敗でエラーメッセージを表示する', async () => {
    const error = Object.assign(new Error(), { code: 'auth/popup-closed-by-user' })
    vi.mocked(useAuthStore).mockReturnValue({
      signInWithGoogle: vi.fn().mockRejectedValue(error),
      signInWithYahoo: vi.fn(),
      isLoading: false,
    } as never)

    renderLoginPage()
    fireEvent.click(screen.getByTestId('login-google-button'))

    await waitFor(() => {
      expect(screen.getByTestId('login-error-message')).toBeInTheDocument()
      expect(screen.getByTestId('login-error-message')).toHaveTextContent(
        'ログインをキャンセルしました',
      )
    })
  })

  it('isLoading=true のときボタンが disabled になる', () => {
    vi.mocked(useAuthStore).mockReturnValue({
      signInWithGoogle: vi.fn(),
      signInWithYahoo: vi.fn(),
      isLoading: true,
    } as never)

    renderLoginPage()
    expect(screen.getByTestId('login-google-button')).toBeDisabled()
    expect(screen.getByTestId('login-yahoo-button')).toBeDisabled()
  })
})
