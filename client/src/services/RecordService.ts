import { db } from '../db/database'
import { ServiceError, type GrowthRecord, type NewRecord, type UpdateRecord, type Period, type PaginatedResult } from '../types'
import { filterByPeriod } from '../utils/dateUtils'

const DEFAULT_PAGE_SIZE = 50

export const RecordService = {
  async getAll(): Promise<GrowthRecord[]> {
    try {
      return await db.records.orderBy('date').reverse().toArray()
    } catch (error) {
      console.error('[RecordService.getAll]', error)
      throw new ServiceError('記録の取得に失敗しました')
    }
  },

  async getById(id: number): Promise<GrowthRecord | undefined> {
    try {
      return await db.records.get(id)
    } catch (error) {
      console.error('[RecordService.getById]', error)
      throw new ServiceError('記録の取得に失敗しました')
    }
  },

  async getByPeriod(period: Period): Promise<GrowthRecord[]> {
    try {
      const all = await db.records.orderBy('date').toArray()
      return filterByPeriod(all, period)
    } catch (error) {
      console.error('[RecordService.getByPeriod]', error)
      throw new ServiceError('記録の取得に失敗しました')
    }
  },

  async getPaginated(
    page: number,
    pageSize = DEFAULT_PAGE_SIZE,
  ): Promise<PaginatedResult<GrowthRecord>> {
    try {
      const total = await db.records.count()
      const records = await db.records
        .orderBy('date')
        .reverse()
        .offset(page * pageSize)
        .limit(pageSize)
        .toArray()
      return { records, total }
    } catch (error) {
      console.error('[RecordService.getPaginated]', error)
      throw new ServiceError('記録の取得に失敗しました')
    }
  },

  async create(data: NewRecord): Promise<number> {
    try {
      return await db.records.add(data as GrowthRecord)
    } catch (error) {
      console.error('[RecordService.create]', error)
      throw new ServiceError('記録の保存に失敗しました')
    }
  },

  async update(id: number, data: Partial<UpdateRecord>): Promise<void> {
    try {
      await db.records.update(id, data)
    } catch (error) {
      console.error('[RecordService.update]', error)
      throw new ServiceError('記録の更新に失敗しました')
    }
  },

  async delete(id: number): Promise<void> {
    try {
      await db.records.delete(id)
    } catch (error) {
      console.error('[RecordService.delete]', error)
      throw new ServiceError('記録の削除に失敗しました')
    }
  },
}
