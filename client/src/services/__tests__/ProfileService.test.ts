import { describe, it, expect, beforeEach } from 'vitest'
import { IDBFactory } from 'fake-indexeddb'
import { db } from '../../db/database'
import { ProfileService } from '../ProfileService'

beforeEach(async () => {
  globalThis.indexedDB = new IDBFactory()
  db.close()
  await db.open()
})

describe('ProfileService', () => {
  describe('get', () => {
    it('プロファイルが存在しない場合は undefined を返す', async () => {
      const profile = await ProfileService.get()
      expect(profile).toBeUndefined()
    })

    it('保存済みプロファイルを取得できる', async () => {
      await ProfileService.save({ name: 'おはぎ', birthDate: '2023-04-01' })
      const profile = await ProfileService.get()
      expect(profile).toBeDefined()
      expect(profile?.name).toBe('おはぎ')
      expect(profile?.birthDate).toBe('2023-04-01')
      expect(profile?.id).toBe(1)
    })
  })

  describe('save', () => {
    it('プロファイルを保存できる', async () => {
      await ProfileService.save({ name: 'おはぎ' })
      const profile = await ProfileService.get()
      expect(profile?.name).toBe('おはぎ')
      expect(profile?.updatedAt).toBeDefined()
    })

    it('上書き保存（upsert）できる', async () => {
      await ProfileService.save({ name: 'おはぎ' })
      await ProfileService.save({ name: 'はぎ', birthDate: '2022-12-01' })
      const profile = await ProfileService.get()
      expect(profile?.name).toBe('はぎ')
      expect(profile?.birthDate).toBe('2022-12-01')
    })

    it('updatedAt が ISO 文字列で保存される', async () => {
      await ProfileService.save({ name: 'おはぎ' })
      const profile = await ProfileService.get()
      expect(profile?.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    })

    it('id は常に 1 になる', async () => {
      await ProfileService.save({ name: 'おはぎ' })
      const profile = await ProfileService.get()
      expect(profile?.id).toBe(1)
    })
  })
})
