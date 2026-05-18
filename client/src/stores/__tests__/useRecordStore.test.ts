import { describe, it, expect, beforeEach, vi } from 'vitest'
import { IDBFactory } from 'fake-indexeddb'
import { db } from '../../db/database'
import { useRecordStore, selectFilteredRecords, selectLatestRecord } from '../useRecordStore'
import { RecordService } from '../../services/RecordService'
import { PhotoService } from '../../services/PhotoService'
import type { GrowthRecord } from '../../types'

const makeRecord = (overrides: Partial<GrowthRecord> = {}): Omit<GrowthRecord, 'id'> => ({
  date: '2024-01-15',
  weightKg: 3.45,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
})

beforeEach(async () => {
  globalThis.indexedDB = new IDBFactory()
  db.close()
  await db.open()
  useRecordStore.setState({ records: [], isLoading: false, period: 'all' })
})

describe('useRecordStore', () => {
  describe('fetchRecords', () => {
    it('DB のレコードを取得してストアに格納する', async () => {
      await RecordService.create(makeRecord({ date: '2024-03-01' }))
      await RecordService.create(makeRecord({ date: '2024-01-01' }))

      await useRecordStore.getState().fetchRecords()
      const { records } = useRecordStore.getState()

      expect(records).toHaveLength(2)
      expect(records[0].date).toBe('2024-03-01') // 降順
    })

    it('取得中は isLoading が true になる', async () => {
      const loadingStates: boolean[] = []
      const unsubscribe = useRecordStore.subscribe((state) => {
        loadingStates.push(state.isLoading)
      })

      await useRecordStore.getState().fetchRecords()
      unsubscribe()

      expect(loadingStates).toContain(true)
      expect(useRecordStore.getState().isLoading).toBe(false)
    })
  })

  describe('addRecord', () => {
    it('レコードを追加してストアの先頭に挿入する', async () => {
      await useRecordStore.getState().fetchRecords()
      await useRecordStore.getState().addRecord(makeRecord({ date: '2024-06-01' }))

      const { records } = useRecordStore.getState()
      expect(records).toHaveLength(1)
      expect(records[0].date).toBe('2024-06-01')
      expect(records[0].id).toBeDefined()
    })

    it('追加後は isLoading が false に戻る', async () => {
      await useRecordStore.getState().addRecord(makeRecord())
      expect(useRecordStore.getState().isLoading).toBe(false)
    })
  })

  describe('updateRecord', () => {
    it('指定フィールドを更新してストアを反映する', async () => {
      await useRecordStore.getState().addRecord(makeRecord({ weightKg: 3.0 }))
      const { records } = useRecordStore.getState()
      const id = records[0].id!

      await useRecordStore.getState().updateRecord(id, { weightKg: 4.5 })

      const updated = useRecordStore.getState().records.find((r) => r.id === id)
      expect(updated?.weightKg).toBe(4.5)
    })
  })

  describe('deleteRecord', () => {
    it('レコードを削除してストアから除去する', async () => {
      await useRecordStore.getState().addRecord(makeRecord())
      const id = useRecordStore.getState().records[0].id!

      await useRecordStore.getState().deleteRecord(id)
      expect(useRecordStore.getState().records.find((r) => r.id === id)).toBeUndefined()
    })

    it('写真を cascade 削除する', async () => {
      const deleteByRecordId = vi.spyOn(PhotoService, 'deleteByRecordId')

      await useRecordStore.getState().addRecord(makeRecord())
      const id = useRecordStore.getState().records[0].id!
      await useRecordStore.getState().deleteRecord(id)

      expect(deleteByRecordId).toHaveBeenCalledWith(id)
      deleteByRecordId.mockRestore()
    })
  })

  describe('setPeriod', () => {
    it('period を更新する', () => {
      useRecordStore.getState().setPeriod('3m')
      expect(useRecordStore.getState().period).toBe('3m')
    })
  })
})

describe('selectFilteredRecords', () => {
  it('period に基づいてレコードを絞り込む', () => {
    const today = new Date()
    const recentDate = today.toISOString().split('T')[0]
    const oldDate = '2020-01-01'

    useRecordStore.setState({
      records: [makeRecord({ date: recentDate }) as GrowthRecord, makeRecord({ date: oldDate }) as GrowthRecord],
      period: '1m',
    })

    const filtered = selectFilteredRecords(useRecordStore.getState())
    expect(filtered.some((r) => r.date === oldDate)).toBe(false)
  })
})

describe('selectLatestRecord', () => {
  it('最新日付のレコードを返す', () => {
    useRecordStore.setState({
      records: [
        makeRecord({ date: '2024-01-01' }) as GrowthRecord,
        makeRecord({ date: '2024-06-01' }) as GrowthRecord,
        makeRecord({ date: '2024-03-01' }) as GrowthRecord,
      ],
      period: 'all',
    })
    const latest = selectLatestRecord(useRecordStore.getState())
    expect(latest?.date).toBe('2024-06-01')
  })

  it('レコードが空のとき undefined を返す', () => {
    useRecordStore.setState({ records: [], period: 'all' })
    expect(selectLatestRecord(useRecordStore.getState())).toBeUndefined()
  })
})
