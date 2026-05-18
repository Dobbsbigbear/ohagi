import { create } from 'zustand'
import { ServiceError, type Profile } from '../types'
import { ProfileService } from '../services/ProfileService'
import { useUIStore } from './useUIStore'

interface ProfileState {
  profile: Profile | null
  isLoading: boolean
  fetchProfile: () => Promise<void>
  saveProfile: (data: Omit<Profile, 'id' | 'updatedAt'>) => Promise<void>
}

export const useProfileStore = create<ProfileState>((set) => ({
  profile: null,
  isLoading: false,

  fetchProfile: async () => {
    set({ isLoading: true })
    try {
      const profile = await ProfileService.get()
      set({ profile: profile ?? null })
    } catch (error) {
      const message =
        error instanceof ServiceError ? error.message : 'プロファイルの取得に失敗しました'
      useUIStore.getState().showToast(message, 'error')
    } finally {
      set({ isLoading: false })
    }
  },

  saveProfile: async (data) => {
    set({ isLoading: true })
    try {
      await ProfileService.save(data)
      const profile = await ProfileService.get()
      set({ profile: profile ?? null })
      useUIStore.getState().showToast('プロファイルを保存しました', 'success')
    } catch (error) {
      const message =
        error instanceof ServiceError ? error.message : 'プロファイルの保存に失敗しました'
      useUIStore.getState().showToast(message, 'error')
      throw error
    } finally {
      set({ isLoading: false })
    }
  },
}))
