import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhotoModal } from '../PhotoModal'
import { PhotoService } from '../../../services/PhotoService'
import { RecordService } from '../../../services/RecordService'
import { useUIStore } from '../../../stores/useUIStore'
import type { Photo, GrowthRecord } from '../../../types'

const makePhoto = (id = 1): Photo => ({
  id,
  recordId: 10,
  data: new ArrayBuffer(8),
  mimeType: 'image/jpeg',
  sizeBytes: 8,
  createdAt: new Date().toISOString(),
})

const makeRecord = (): GrowthRecord => ({
  id: 10,
  date: '2024-06-15',
  weightKg: 3.5,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

const FAKE_URL = 'blob:http://localhost/fake-url'

beforeEach(() => {
  useUIStore.setState({ activePhotoId: null, confirmDialog: null, toast: null })
  vi.spyOn(PhotoService, 'getById').mockResolvedValue(makePhoto())
  vi.spyOn(PhotoService, 'toObjectURL').mockReturnValue(FAKE_URL)
  vi.spyOn(PhotoService, 'delete').mockResolvedValue()
  vi.spyOn(RecordService, 'getById').mockResolvedValue(makeRecord())
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
})

describe('PhotoModal', () => {
  it('activePhotoId が null のとき何も表示しない', () => {
    render(<PhotoModal onDeleted={vi.fn()} />)
    expect(screen.queryByTestId('photo-modal')).not.toBeInTheDocument()
  })

  it('activePhotoId が設定されたとき PhotoModal を表示する', async () => {
    useUIStore.setState({ activePhotoId: 1 })
    render(<PhotoModal onDeleted={vi.fn()} />)
    await waitFor(() => {
      expect(screen.getByTestId('photo-modal')).toBeInTheDocument()
    })
  })

  it('写真と記録情報を読み込む', async () => {
    useUIStore.setState({ activePhotoId: 1 })
    render(<PhotoModal onDeleted={vi.fn()} />)
    await waitFor(() => {
      expect(PhotoService.getById).toHaveBeenCalledWith(1)
      expect(RecordService.getById).toHaveBeenCalledWith(10)
    })
  })

  it('記録の体重が表示される', async () => {
    useUIStore.setState({ activePhotoId: 1 })
    render(<PhotoModal onDeleted={vi.fn()} />)
    await waitFor(() => {
      expect(screen.getByText('3.50 kg')).toBeInTheDocument()
    })
  })

  describe('削除フロー', () => {
    it('削除ボタンタップ → ConfirmDialog が表示される', async () => {
      const user = userEvent.setup()
      useUIStore.setState({ activePhotoId: 1 })
      render(<PhotoModal onDeleted={vi.fn()} />)
      await waitFor(() => screen.getByTestId('photo-delete-button'))
      await user.click(screen.getByTestId('photo-delete-button'))
      expect(useUIStore.getState().confirmDialog).not.toBeNull()
    })

    it('確認後: PhotoService.delete → closePhoto → onDeleted の順に実行される', async () => {
      const user = userEvent.setup()
      const onDeleted = vi.fn()
      useUIStore.setState({ activePhotoId: 1 })
      render(<PhotoModal onDeleted={onDeleted} />)
      await waitFor(() => screen.getByTestId('photo-delete-button'))
      await user.click(screen.getByTestId('photo-delete-button'))

      const { onConfirm } = useUIStore.getState().confirmDialog!
      await onConfirm()

      expect(PhotoService.delete).toHaveBeenCalledWith(1)
      expect(useUIStore.getState().activePhotoId).toBeNull()
      expect(onDeleted).toHaveBeenCalledWith(1)
    })

    it('削除後に成功トースト が表示される', async () => {
      const user = userEvent.setup()
      useUIStore.setState({ activePhotoId: 1 })
      render(<PhotoModal onDeleted={vi.fn()} />)
      await waitFor(() => screen.getByTestId('photo-delete-button'))
      await user.click(screen.getByTestId('photo-delete-button'))

      const { onConfirm } = useUIStore.getState().confirmDialog!
      await onConfirm()

      expect(useUIStore.getState().toast?.message).toBe('写真を削除しました')
      expect(useUIStore.getState().toast?.type).toBe('success')
    })
  })

  describe('Escape キーで閉じる', () => {
    it('Escape キーで closePhoto が呼ばれる', async () => {
      useUIStore.setState({ activePhotoId: 1 })
      render(<PhotoModal onDeleted={vi.fn()} />)
      await waitFor(() => screen.getByTestId('photo-modal'))
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      expect(useUIStore.getState().activePhotoId).toBeNull()
    })
  })
})
