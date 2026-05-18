import { db } from '../db/database'
import { ServiceError, type Photo } from '../types'

export const PhotoService = {
  async getByRecordId(recordId: number): Promise<Photo[]> {
    try {
      return await db.photos.where('recordId').equals(recordId).toArray()
    } catch (error) {
      console.error('[PhotoService.getByRecordId]', error)
      throw new ServiceError('写真の取得に失敗しました')
    }
  },

  async getById(id: number): Promise<Photo | undefined> {
    try {
      return await db.photos.get(id)
    } catch (error) {
      console.error('[PhotoService.getById]', error)
      throw new ServiceError('写真の取得に失敗しました')
    }
  },

  async getAllPhotoIds(): Promise<Array<{ id: number; recordId: number }>> {
    try {
      const photos = await db.photos.toArray()
      return photos.map(({ id, recordId }) => ({ id: id!, recordId }))
    } catch (error) {
      console.error('[PhotoService.getAllPhotoIds]', error)
      throw new ServiceError('写真一覧の取得に失敗しました')
    }
  },

  async create(recordId: number, data: ArrayBuffer, mimeType: string): Promise<number> {
    try {
      const photo: Omit<Photo, 'id'> = {
        recordId,
        data,
        mimeType,
        sizeBytes: data.byteLength,
        createdAt: new Date().toISOString(),
      }
      return await db.photos.add(photo as Photo)
    } catch (error) {
      console.error('[PhotoService.create]', error)
      throw new ServiceError('写真の保存に失敗しました')
    }
  },

  async delete(id: number): Promise<void> {
    try {
      await db.photos.delete(id)
    } catch (error) {
      console.error('[PhotoService.delete]', error)
      throw new ServiceError('写真の削除に失敗しました')
    }
  },

  async deleteByRecordId(recordId: number): Promise<number> {
    try {
      return await db.photos.where('recordId').equals(recordId).delete()
    } catch (error) {
      console.error('[PhotoService.deleteByRecordId]', error)
      throw new ServiceError('写真の削除に失敗しました')
    }
  },

  toObjectURL(photo: Pick<Photo, 'data' | 'mimeType'>): string {
    return URL.createObjectURL(new Blob([photo.data], { type: photo.mimeType }))
  },
}
