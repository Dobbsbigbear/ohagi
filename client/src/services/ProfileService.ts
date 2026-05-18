import { db } from '../db/database'
import { ServiceError, type Profile } from '../types'

const PROFILE_ID = 1 as const

export const ProfileService = {
  async get(): Promise<Profile | undefined> {
    try {
      return await db.profile.get(PROFILE_ID)
    } catch (error) {
      console.error('[ProfileService.get]', error)
      throw new ServiceError('プロファイルの取得に失敗しました')
    }
  },

  async save(data: Omit<Profile, 'id' | 'updatedAt'>): Promise<void> {
    try {
      const profile: Profile = {
        id: PROFILE_ID,
        ...data,
        updatedAt: new Date().toISOString(),
      }
      await db.profile.put(profile)
    } catch (error) {
      console.error('[ProfileService.save]', error)
      throw new ServiceError('プロファイルの保存に失敗しました')
    }
  },
}
