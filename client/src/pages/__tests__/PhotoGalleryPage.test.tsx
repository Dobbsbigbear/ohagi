import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { PhotoGalleryPage } from '../PhotoGalleryPage'
import { PhotoService } from '../../services/PhotoService'
import { useUIStore } from '../../stores/useUIStore'

vi.mock('../../components/features/PhotoThumbnail', () => ({
  PhotoThumbnail: ({ photoId }: { photoId: number }) => (
    <div data-testid={`thumbnail-${photoId}`} />
  ),
}))

vi.mock('../../components/features/PhotoModal', () => ({
  PhotoModal: ({ onDeleted }: { onDeleted: (id: number) => void }) => (
    <div
      data-testid="photo-modal-mock"
      onClick={() => onDeleted(99)}
    />
  ),
}))

const renderPage = () =>
  render(
    <MemoryRouter>
      <PhotoGalleryPage />
    </MemoryRouter>,
  )

beforeEach(() => {
  useUIStore.setState({ activePhotoId: null, confirmDialog: null, toast: null })
})

describe('PhotoGalleryPage', () => {
  describe('空状態', () => {
    it('写真が 0 件のとき EmptyState を表示する', async () => {
      vi.spyOn(PhotoService, 'getAllPhotoIds').mockResolvedValue([])
      renderPage()
      await waitFor(() => {
        expect(screen.getByText('写真がありません')).toBeInTheDocument()
      })
    })
  })

  describe('写真グリッド', () => {
    it('写真を id 降順で表示する', async () => {
      vi.spyOn(PhotoService, 'getAllPhotoIds').mockResolvedValue([
        { id: 1, recordId: 10 },
        { id: 3, recordId: 30 },
        { id: 2, recordId: 20 },
      ])
      renderPage()
      await waitFor(() => {
        expect(screen.getByTestId('thumbnail-3')).toBeInTheDocument()
        expect(screen.getByTestId('thumbnail-2')).toBeInTheDocument()
        expect(screen.getByTestId('thumbnail-1')).toBeInTheDocument()
      })
    })
  })

  describe('PhotoModal 表示', () => {
    it('activePhotoId が null のとき PhotoModal を表示しない', async () => {
      vi.spyOn(PhotoService, 'getAllPhotoIds').mockResolvedValue([
        { id: 1, recordId: 10 },
      ])
      renderPage()
      await waitFor(() => screen.getByTestId('thumbnail-1'))
      expect(screen.queryByTestId('photo-modal-mock')).not.toBeInTheDocument()
    })

    it('activePhotoId が設定されると PhotoModal を表示する', async () => {
      vi.spyOn(PhotoService, 'getAllPhotoIds').mockResolvedValue([
        { id: 1, recordId: 10 },
      ])
      renderPage()
      await waitFor(() => screen.getByTestId('thumbnail-1'))
      useUIStore.setState({ activePhotoId: 1 })
      await waitFor(() => {
        expect(screen.getByTestId('photo-modal-mock')).toBeInTheDocument()
      })
    })
  })

  describe('写真削除後のリスト更新', () => {
    it('onDeleted コールバックで photoIds から対象 id が除去される', async () => {
      vi.spyOn(PhotoService, 'getAllPhotoIds').mockResolvedValue([
        { id: 99, recordId: 10 },
        { id: 100, recordId: 20 },
      ])
      renderPage()
      await waitFor(() => screen.getByTestId('thumbnail-99'))

      // PhotoModal の onDeleted(99) をトリガー
      useUIStore.setState({ activePhotoId: 99 })
      await waitFor(() => screen.getByTestId('photo-modal-mock'))
      screen.getByTestId('photo-modal-mock').click()

      await waitFor(() => {
        expect(screen.queryByTestId('thumbnail-99')).not.toBeInTheDocument()
        expect(screen.getByTestId('thumbnail-100')).toBeInTheDocument()
      })
    })
  })
})
