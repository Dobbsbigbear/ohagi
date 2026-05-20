import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhotoPicker } from '../PhotoPicker'

const defaultProps = {
  existingPhotos: [],
  existingPhotoUrls: [],
  photosToDelete: [],
  newFiles: [],
  newPreviewUrls: [],
  onAddFiles: vi.fn(),
  onDeleteExisting: vi.fn(),
  onDeleteNew: vi.fn(),
  maxPhotos: 5,
}

describe('PhotoPicker', () => {
  it('初期状態で「写真を追加」ボタンが表示される', () => {
    render(<PhotoPicker {...defaultProps} />)
    expect(screen.getByTestId('photo-add-button')).toBeInTheDocument()
  })

  it('maxPhotos に達したら追加ボタンが非表示になる', () => {
    const files = [1, 2, 3, 4, 5].map((i) => new File([], `${i}.jpg`))
    const previews = ['url1', 'url2', 'url3', 'url4', 'url5']
    render(
      <PhotoPicker
        {...defaultProps}
        newFiles={files}
        newPreviewUrls={previews}
      />,
    )
    expect(screen.queryByTestId('photo-add-button')).toBeNull()
  })

  it('新規写真の削除ボタンが存在する', () => {
    const previews = ['blob:mock-url']
    render(
      <PhotoPicker
        {...defaultProps}
        newFiles={[new File([], 'a.jpg')]}
        newPreviewUrls={previews}
      />,
    )
    expect(screen.getByTestId('delete-new-0')).toBeInTheDocument()
  })

  it('新規写真の削除ボタンを押すと onDeleteNew が呼ばれる', async () => {
    const onDeleteNew = vi.fn()
    const previews = ['blob:mock-url']
    render(
      <PhotoPicker
        {...defaultProps}
        newFiles={[new File([], 'a.jpg')]}
        newPreviewUrls={previews}
        onDeleteNew={onDeleteNew}
      />,
    )
    await userEvent.click(screen.getByTestId('delete-new-0'))
    expect(onDeleteNew).toHaveBeenCalledWith(0)
  })

  it('枚数カウントが正しく表示される', () => {
    render(
      <PhotoPicker
        {...defaultProps}
        newFiles={[new File([], 'a.jpg'), new File([], 'b.jpg')]}
        newPreviewUrls={['url1', 'url2']}
      />,
    )
    expect(screen.getByText('2 / 5 枚')).toBeInTheDocument()
  })
})
