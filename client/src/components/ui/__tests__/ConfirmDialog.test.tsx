import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConfirmDialog } from '../ConfirmDialog'
import { useUIStore } from '../../../stores/useUIStore'

beforeEach(() => {
  useUIStore.setState({ toast: null, confirmDialog: null, activePhotoId: null, _toastTimerId: null })
})

describe('ConfirmDialog', () => {
  it('confirmDialog が null のとき何も表示しない', () => {
    render(<ConfirmDialog />)
    expect(screen.queryByTestId('confirm-dialog')).toBeNull()
  })

  it('ダイアログにメッセージが表示される', () => {
    useUIStore.getState().showConfirm('本当に削除しますか？', vi.fn())
    render(<ConfirmDialog />)
    expect(screen.getByTestId('confirm-dialog')).toHaveTextContent('本当に削除しますか？')
  })

  it('「削除する」ボタンで onConfirm が実行される', async () => {
    const onConfirm = vi.fn()
    useUIStore.getState().showConfirm('削除しますか？', onConfirm)
    render(<ConfirmDialog />)
    await userEvent.click(screen.getByTestId('confirm-dialog-ok'))
    expect(onConfirm).toHaveBeenCalledOnce()
  })

  it('「削除する」ボタン押下後にダイアログが閉じる', async () => {
    useUIStore.getState().showConfirm('削除しますか？', vi.fn())
    render(<ConfirmDialog />)
    await userEvent.click(screen.getByTestId('confirm-dialog-ok'))
    expect(useUIStore.getState().confirmDialog).toBeNull()
  })

  it('「キャンセル」ボタンで onConfirm が実行されない', async () => {
    const onConfirm = vi.fn()
    useUIStore.getState().showConfirm('削除しますか？', onConfirm)
    render(<ConfirmDialog />)
    await userEvent.click(screen.getByTestId('confirm-dialog-cancel'))
    expect(onConfirm).not.toHaveBeenCalled()
    expect(useUIStore.getState().confirmDialog).toBeNull()
  })

  it('role="dialog" と aria-modal が設定されている', () => {
    useUIStore.getState().showConfirm('削除しますか？', vi.fn())
    render(<ConfirmDialog />)
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
  })
})
