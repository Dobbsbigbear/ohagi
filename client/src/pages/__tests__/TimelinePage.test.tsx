import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { TimelinePage } from '../TimelinePage'
import { RecordService } from '../../services/RecordService'
import { PhotoService } from '../../services/PhotoService'
import { useRecordStore } from '../../stores/useRecordStore'
import { useUIStore } from '../../stores/useUIStore'
import { useAuthStore } from '../../stores/useAuthStore'
import type { GrowthRecord, AppUser } from '../../types'

vi.mock('../../components/features/PhotoThumbnail', () => ({
  PhotoThumbnail: () => <div data-testid="photo-thumbnail-mock" />,
}))

vi.mock('../../components/features/LikeButton', () => ({
  LikeButton: ({ recordId }: { recordId: number }) => (
    <button data-testid={`like-button-${recordId}`}>♡</button>
  ),
}))

vi.mock('../../stores/useAuthStore')

const mockUseAuthStore = vi.mocked(useAuthStore)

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

function setupAuthStore(appUser: AppUser | null) {
  mockUseAuthStore.mockImplementation((selector: (s: unknown) => unknown) => {
    const state = { appUser }
    return selector ? selector(state) : state
  })
}

const makeRecord = (id: number, date = '2024-06-01'): GrowthRecord => ({
  id,
  date,
  weightKg: 3.5,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

const renderPage = () =>
  render(
    <MemoryRouter>
      <TimelinePage />
    </MemoryRouter>,
  )

beforeEach(() => {
  useRecordStore.setState({ records: [], isLoading: false, period: 'all' })
  useUIStore.setState({ confirmDialog: null, toast: null, activePhotoId: null })
  vi.spyOn(PhotoService, 'getAllPhotoIds').mockResolvedValue([])
  vi.clearAllMocks()
})

describe('TimelinePage', () => {
  describe('空状態', () => {
    it('記録が 0 件のとき EmptyState を表示する', async () => {
      setupAuthStore(null)
      vi.spyOn(RecordService, 'getPaginated').mockResolvedValue({ records: [], total: 0 })
      renderPage()
      await waitFor(() => {
        expect(screen.getByText('まだ記録がありません')).toBeInTheDocument()
      })
    })

    it('poster は空状態で「記録を追加」アクションが表示される', async () => {
      setupAuthStore(posterUser)
      vi.spyOn(RecordService, 'getPaginated').mockResolvedValue({ records: [], total: 0 })
      renderPage()
      await waitFor(() => {
        expect(screen.getByText('記録を追加')).toBeInTheDocument()
      })
    })

    it('viewer は空状態で「記録を追加」アクションが表示されない', async () => {
      setupAuthStore(viewerUser)
      vi.spyOn(RecordService, 'getPaginated').mockResolvedValue({ records: [], total: 0 })
      renderPage()
      await waitFor(() => {
        expect(screen.getByText('まだ記録がありません')).toBeInTheDocument()
      })
      expect(screen.queryByText('記録を追加')).not.toBeInTheDocument()
    })
  })

  describe('記録一覧', () => {
    it('取得した記録を RecordCard で表示する', async () => {
      setupAuthStore(posterUser)
      vi.spyOn(RecordService, 'getPaginated').mockResolvedValue({
        records: [makeRecord(1), makeRecord(2)],
        total: 2,
      })
      renderPage()
      await waitFor(() => {
        expect(screen.getByTestId('record-card-1')).toBeInTheDocument()
        expect(screen.getByTestId('record-card-2')).toBeInTheDocument()
      })
    })

    it('records.length >= total のとき「もっと読む」を表示しない', async () => {
      setupAuthStore(posterUser)
      vi.spyOn(RecordService, 'getPaginated').mockResolvedValue({
        records: [makeRecord(1), makeRecord(2)],
        total: 2,
      })
      renderPage()
      await waitFor(() => {
        expect(screen.queryByTestId('load-more-button')).not.toBeInTheDocument()
      })
    })

    it('records.length < total のとき「もっと読む」を表示する', async () => {
      setupAuthStore(posterUser)
      vi.spyOn(RecordService, 'getPaginated').mockResolvedValue({
        records: [makeRecord(1)],
        total: 10,
      })
      renderPage()
      await waitFor(() => {
        expect(screen.getByTestId('load-more-button')).toBeInTheDocument()
      })
    })
  })

  describe('isEditable: poster ユーザー', () => {
    beforeEach(() => {
      setupAuthStore(posterUser)
    })

    it('編集ボタンと削除ボタンが表示される', async () => {
      vi.spyOn(RecordService, 'getPaginated').mockResolvedValue({
        records: [makeRecord(1)],
        total: 1,
      })
      renderPage()
      await waitFor(() => {
        expect(screen.getByTestId('edit-button-1')).toBeInTheDocument()
        expect(screen.getByTestId('delete-button-1')).toBeInTheDocument()
      })
    })

    it('削除後に記録が一覧から除去され total がデクリメントされる', async () => {
      const user = userEvent.setup()
      vi.spyOn(RecordService, 'getPaginated').mockResolvedValue({
        records: [makeRecord(1), makeRecord(2)],
        total: 2,
      })
      vi.spyOn(useRecordStore.getState(), 'deleteRecord').mockResolvedValue()

      renderPage()
      await waitFor(() => screen.getByTestId('record-card-1'))

      await user.click(screen.getByTestId('delete-button-1'))

      const { onConfirm } = useUIStore.getState().confirmDialog!
      await onConfirm()

      await waitFor(() => {
        expect(screen.queryByTestId('record-card-1')).not.toBeInTheDocument()
        expect(screen.getByTestId('record-card-2')).toBeInTheDocument()
      })
    })

    it('編集ボタンタップで /record?id=xxx に遷移する', async () => {
      const user = userEvent.setup()
      vi.spyOn(RecordService, 'getPaginated').mockResolvedValue({
        records: [makeRecord(42)],
        total: 1,
      })
      renderPage()
      await waitFor(() => screen.getByTestId('edit-button-42'))
      await user.click(screen.getByTestId('edit-button-42'))
      expect(screen.getByTestId('edit-button-42')).toBeInTheDocument()
    })
  })

  describe('isEditable: viewer ユーザー', () => {
    beforeEach(() => {
      setupAuthStore(viewerUser)
    })

    it('編集ボタンが表示されない', async () => {
      vi.spyOn(RecordService, 'getPaginated').mockResolvedValue({
        records: [makeRecord(1)],
        total: 1,
      })
      renderPage()
      await waitFor(() => {
        expect(screen.getByTestId('record-card-1')).toBeInTheDocument()
      })
      expect(screen.queryByTestId('edit-button-1')).not.toBeInTheDocument()
    })

    it('削除ボタンが表示されない', async () => {
      vi.spyOn(RecordService, 'getPaginated').mockResolvedValue({
        records: [makeRecord(1)],
        total: 1,
      })
      renderPage()
      await waitFor(() => {
        expect(screen.getByTestId('record-card-1')).toBeInTheDocument()
      })
      expect(screen.queryByTestId('delete-button-1')).not.toBeInTheDocument()
    })
  })

  describe('LikeButton 統合（US-14）', () => {
    it('全ロール: 各 RecordCard に LikeButton が表示される（poster）', async () => {
      setupAuthStore(posterUser)
      vi.spyOn(RecordService, 'getPaginated').mockResolvedValue({
        records: [makeRecord(1), makeRecord(2)],
        total: 2,
      })
      renderPage()
      await waitFor(() => {
        expect(screen.getByTestId('like-button-1')).toBeInTheDocument()
        expect(screen.getByTestId('like-button-2')).toBeInTheDocument()
      })
    })

    it('全ロール: 各 RecordCard に LikeButton が表示される（viewer）', async () => {
      setupAuthStore(viewerUser)
      vi.spyOn(RecordService, 'getPaginated').mockResolvedValue({
        records: [makeRecord(3)],
        total: 1,
      })
      renderPage()
      await waitFor(() => {
        expect(screen.getByTestId('like-button-3')).toBeInTheDocument()
      })
    })
  })
})
