import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { PhotoThumbnail } from '../PhotoThumbnail'
import { PhotoService } from '../../../services/PhotoService'
import type { Photo } from '../../../types'

const makePhoto = (): Photo => ({
  id: 1,
  recordId: 10,
  data: new ArrayBuffer(8),
  mimeType: 'image/jpeg',
  sizeBytes: 8,
  createdAt: new Date().toISOString(),
})

const FAKE_URL = 'blob:http://localhost/fake-url'

beforeEach(() => {
  vi.spyOn(PhotoService, 'getById').mockResolvedValue(makePhoto())
  vi.spyOn(PhotoService, 'toObjectURL').mockReturnValue(FAKE_URL)
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
})

describe('PhotoThumbnail', () => {
  it('マウント時に getById を呼び出す', async () => {
    render(<PhotoThumbnail photoId={1} onClick={vi.fn()} />)
    await waitFor(() => {
      expect(PhotoService.getById).toHaveBeenCalledWith(1)
    })
  })

  it('ロード完了後に img を表示する', async () => {
    render(<PhotoThumbnail photoId={1} onClick={vi.fn()} alt="テスト写真" />)
    await waitFor(() => {
      expect(screen.getByTestId('photo-thumbnail-1')).toBeInTheDocument()
    })
    expect(screen.getByAltText('テスト写真')).toBeInTheDocument()
  })

  it('ロード中はプレースホルダーを表示する', () => {
    // getById が解決しない（pending）状態
    vi.spyOn(PhotoService, 'getById').mockReturnValue(new Promise(() => {}))
    render(<PhotoThumbnail photoId={1} onClick={vi.fn()} />)
    expect(screen.getByTestId('photo-thumbnail-loading-1')).toBeInTheDocument()
  })

  it('クリック時に onClick(photoId) を呼び出す', async () => {
    const onClick = vi.fn()
    render(<PhotoThumbnail photoId={1} onClick={onClick} />)
    await waitFor(() => screen.getByTestId('photo-thumbnail-1'))
    screen.getByTestId('photo-thumbnail-1').click()
    expect(onClick).toHaveBeenCalledWith(1)
  })

  it('アンマウント時に URL.revokeObjectURL を呼び出す（PATTERN-02）', async () => {
    const { unmount } = render(<PhotoThumbnail photoId={1} onClick={vi.fn()} />)
    await waitFor(() => screen.getByTestId('photo-thumbnail-1'))
    unmount()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith(FAKE_URL)
  })
})
