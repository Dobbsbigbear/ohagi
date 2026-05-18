import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Toast } from '../Toast'
import { useUIStore } from '../../../stores/useUIStore'

beforeEach(() => {
  useUIStore.setState({ toast: null, confirmDialog: null, activePhotoId: null, _toastTimerId: null })
})

describe('Toast', () => {
  it('toast が null のとき何も表示しない', () => {
    render(<Toast />)
    expect(screen.queryByTestId('toast')).toBeNull()
  })

  it('success toast を表示する', () => {
    useUIStore.getState().showToast('保存しました', 'success')
    render(<Toast />)
    const toast = screen.getByTestId('toast')
    expect(toast).toBeInTheDocument()
    expect(toast).toHaveTextContent('保存しました')
    expect(toast.className).toContain('green')
  })

  it('error toast を表示する', () => {
    useUIStore.getState().showToast('エラーが発生しました', 'error')
    render(<Toast />)
    const toast = screen.getByTestId('toast')
    expect(toast.className).toContain('red')
  })

  it('info toast を表示する', () => {
    useUIStore.getState().showToast('情報', 'info')
    render(<Toast />)
    const toast = screen.getByTestId('toast')
    expect(toast.className).toContain('blue')
  })

  it('閉じるボタンで toast が消える', async () => {
    useUIStore.getState().showToast('テスト', 'success')
    render(<Toast />)
    await userEvent.click(screen.getByTestId('toast-close'))
    expect(useUIStore.getState().toast).toBeNull()
  })

  it('role="alert" が設定されている', () => {
    useUIStore.getState().showToast('テスト', 'info')
    render(<Toast />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})
