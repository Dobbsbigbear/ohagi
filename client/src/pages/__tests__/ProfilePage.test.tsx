import 'fake-indexeddb/auto'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { db } from '../../db/database'
import { ProfilePage } from '../ProfilePage'
import { useProfileStore } from '../../stores/useProfileStore'

beforeEach(async () => {
  await db.delete()
  await db.open()
  useProfileStore.setState({
    profile: null,
    isLoading: false,
    fetchProfile: vi.fn().mockResolvedValue(undefined),
  })
})

describe('ProfilePage', () => {
  it('名前が空のまま保存するとエラーが表示される', async () => {
    render(<ProfilePage />)
    await userEvent.click(screen.getByTestId('profile-save-button'))
    expect(screen.getByTestId('name-error')).toBeInTheDocument()
  })

  it('名前を入力すると保存ボタンが有効', async () => {
    render(<ProfilePage />)
    await userEvent.type(screen.getByTestId('profile-name'), 'おはぎ')
    expect(screen.getByTestId('profile-save-button')).not.toBeDisabled()
  })

  it('プロファイルがある場合フォームに値が反映される', async () => {
    useProfileStore.setState({
      profile: { id: 1, name: 'はぎ', birthDate: '2023-01-01', updatedAt: new Date().toISOString() },
      isLoading: false,
      fetchProfile: vi.fn().mockResolvedValue(undefined),
    })
    render(<ProfilePage />)
    expect((screen.getByTestId('profile-name') as HTMLInputElement).value).toBe('はぎ')
  })

  it('saveProfile が呼ばれる', async () => {
    const saveProfile = vi.fn().mockResolvedValue(undefined)
    useProfileStore.setState({
      profile: null,
      isLoading: false,
      fetchProfile: vi.fn().mockResolvedValue(undefined),
      saveProfile,
    })
    render(<ProfilePage />)
    await userEvent.type(screen.getByTestId('profile-name'), 'おはぎ')
    await userEvent.click(screen.getByTestId('profile-save-button'))
    expect(saveProfile).toHaveBeenCalled()
  })
})
