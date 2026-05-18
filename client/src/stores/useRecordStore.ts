import { create } from 'zustand'
import { ServiceError, type GrowthRecord, type Period } from '../types'
import { RecordService } from '../services/RecordService'
import { PhotoService } from '../services/PhotoService'
import { filterByPeriod } from '../utils/dateUtils'
import { useUIStore } from './useUIStore'

interface RecordState {
  records: GrowthRecord[]
  isLoading: boolean
  period: Period
  fetchRecords: () => Promise<void>
  addRecord: (data: Omit<GrowthRecord, 'id'>) => Promise<void>
  updateRecord: (id: number, data: Partial<Omit<GrowthRecord, 'id' | 'createdAt'>>) => Promise<void>
  deleteRecord: (id: number) => Promise<void>
  setPeriod: (period: Period) => void
}

export const useRecordStore = create<RecordState>((set, get) => ({
  records: [],
  isLoading: false,
  period: 'all',

  fetchRecords: async () => {
    set({ isLoading: true })
    try {
      const records = await RecordService.getAll()
      set({ records })
    } catch (error) {
      const message = error instanceof ServiceError ? error.message : 'データの取得に失敗しました'
      useUIStore.getState().showToast(message, 'error')
    } finally {
      set({ isLoading: false })
    }
  },

  addRecord: async (data) => {
    set({ isLoading: true })
    try {
      const id = await RecordService.create(data)
      const newRecord = await RecordService.getById(id)
      if (newRecord) {
        set((state) => ({ records: [newRecord, ...state.records] }))
      }
    } catch (error) {
      const message = error instanceof ServiceError ? error.message : 'データの保存に失敗しました'
      useUIStore.getState().showToast(message, 'error')
      throw error
    } finally {
      set({ isLoading: false })
    }
  },

  updateRecord: async (id, data) => {
    set({ isLoading: true })
    try {
      const updateData = { ...data, updatedAt: new Date().toISOString() }
      await RecordService.update(id, updateData)
      const updated = await RecordService.getById(id)
      if (updated) {
        set((state) => ({
          records: state.records.map((r) => (r.id === id ? updated : r)),
        }))
      }
    } catch (error) {
      const message = error instanceof ServiceError ? error.message : 'データの更新に失敗しました'
      useUIStore.getState().showToast(message, 'error')
      throw error
    } finally {
      set({ isLoading: false })
    }
  },

  deleteRecord: async (id) => {
    set({ isLoading: true })
    try {
      await PhotoService.deleteByRecordId(id)
      await RecordService.delete(id)
      set((state) => ({ records: state.records.filter((r) => r.id !== id) }))
    } catch (error) {
      const message = error instanceof ServiceError ? error.message : 'データの削除に失敗しました'
      useUIStore.getState().showToast(message, 'error')
      throw error
    } finally {
      set({ isLoading: false })
    }
  },

  setPeriod: (period) => set({ period }),
}))

export const selectFilteredRecords = (state: RecordState) =>
  filterByPeriod(state.records, state.period)

export const selectLatestRecord = (state: RecordState): GrowthRecord | undefined =>
  state.records.length > 0
    ? [...state.records].sort((a, b) => b.date.localeCompare(a.date))[0]
    : undefined
