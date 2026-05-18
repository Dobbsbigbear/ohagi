import { describe, it, expect, beforeEach } from 'vitest'
import { IDBFactory } from 'fake-indexeddb'
import { db } from '../../db/database'
import { RecordService } from '../RecordService'
import type { GrowthRecord } from '../../types'

const makeRecord = (overrides: Partial<GrowthRecord> = {}): Omit<GrowthRecord, 'id'> => ({
  date: '2024-01-15',
  weightKg: 3.45,
  notes: 'テストメモ',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
})

beforeEach(async () => {
  // 各テスト前に DB を完全リセット
  globalThis.indexedDB = new IDBFactory()
  db.close()
  await db.open()
})

describe('RecordService', () => {
  describe('create / getById', () => {
    it('作成した記録を ID で取得できる', async () => {
      const id = await RecordService.create(makeRecord())
      const record = await RecordService.getById(id)
      expect(record).toBeDefined()
      expect(record?.weightKg).toBe(3.45)
      expect(record?.date).toBe('2024-01-15')
    })

    it('存在しない ID は undefined を返す', async () => {
      const record = await RecordService.getById(9999)
      expect(record).toBeUndefined()
    })
  })

  describe('getAll', () => {
    it('全件を日付降順で返す', async () => {
      await RecordService.create(makeRecord({ date: '2024-01-01' }))
      await RecordService.create(makeRecord({ date: '2024-03-01' }))
      await RecordService.create(makeRecord({ date: '2024-02-01' }))
      const records = await RecordService.getAll()
      expect(records).toHaveLength(3)
      expect(records[0].date).toBe('2024-03-01')
      expect(records[2].date).toBe('2024-01-01')
    })

    it('記録が 0 件のとき空配列を返す', async () => {
      expect(await RecordService.getAll()).toHaveLength(0)
    })
  })

  describe('getPaginated', () => {
    it('ページ 0 でページサイズ分だけ返す', async () => {
      for (let i = 1; i <= 5; i++) {
        await RecordService.create(makeRecord({ date: `2024-0${i}-01` }))
      }
      const result = await RecordService.getPaginated(0, 3)
      expect(result.records).toHaveLength(3)
      expect(result.total).toBe(5)
    })

    it('ページ 1 で残りを返す', async () => {
      for (let i = 1; i <= 5; i++) {
        await RecordService.create(makeRecord({ date: `2024-0${i}-01` }))
      }
      const result = await RecordService.getPaginated(1, 3)
      expect(result.records).toHaveLength(2)
      expect(result.total).toBe(5)
    })

    it('total は全件数と一致する', async () => {
      for (let i = 0; i < 10; i++) {
        await RecordService.create(makeRecord())
      }
      const result = await RecordService.getPaginated(0, 3)
      expect(result.total).toBe(10)
    })
  })

  describe('update', () => {
    it('指定フィールドのみ更新する', async () => {
      const id = await RecordService.create(makeRecord())
      await RecordService.update(id, { weightKg: 4.0 })
      const updated = await RecordService.getById(id)
      expect(updated?.weightKg).toBe(4.0)
      expect(updated?.date).toBe('2024-01-15') // 変更なし
    })
  })

  describe('delete', () => {
    it('削除後は getById で undefined になる', async () => {
      const id = await RecordService.create(makeRecord())
      await RecordService.delete(id)
      expect(await RecordService.getById(id)).toBeUndefined()
    })

    it('削除後は getAll に含まれない', async () => {
      const id = await RecordService.create(makeRecord())
      await RecordService.delete(id)
      const records = await RecordService.getAll()
      expect(records.find((r) => r.id === id)).toBeUndefined()
    })
  })
})
