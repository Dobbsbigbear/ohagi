import { describe, it, expect, beforeEach, vi } from 'vitest'
import { IDBFactory } from 'fake-indexeddb'
import { db } from '../../db/database'
import { PhotoService } from '../PhotoService'

const makeBuffer = (size = 100): ArrayBuffer => new ArrayBuffer(size)

beforeEach(async () => {
  globalThis.indexedDB = new IDBFactory()
  db.close()
  await db.open()
})

describe('PhotoService', () => {
  describe('create / getById', () => {
    it('写真を保存して取得できる', async () => {
      const buf = makeBuffer(200)
      const id = await PhotoService.create(1, buf, 'image/jpeg')
      const photo = await PhotoService.getById(id)
      expect(photo).toBeDefined()
      expect(photo?.recordId).toBe(1)
      expect(photo?.mimeType).toBe('image/jpeg')
      expect(photo?.sizeBytes).toBe(200)
    })
  })

  describe('getByRecordId', () => {
    it('指定 recordId の写真をまとめて返す', async () => {
      await PhotoService.create(1, makeBuffer(), 'image/jpeg')
      await PhotoService.create(1, makeBuffer(), 'image/jpeg')
      await PhotoService.create(2, makeBuffer(), 'image/png')
      const photos = await PhotoService.getByRecordId(1)
      expect(photos).toHaveLength(2)
      expect(photos.every((p) => p.recordId === 1)).toBe(true)
    })
  })

  describe('getAllPhotoIds', () => {
    it('id と recordId のみ返す', async () => {
      await PhotoService.create(10, makeBuffer(), 'image/jpeg')
      const ids = await PhotoService.getAllPhotoIds()
      expect(ids).toHaveLength(1)
      expect(ids[0]).toHaveProperty('id')
      expect(ids[0]).toHaveProperty('recordId', 10)
      expect(ids[0]).not.toHaveProperty('data')
    })
  })

  describe('delete', () => {
    it('削除後は getById で undefined になる', async () => {
      const id = await PhotoService.create(1, makeBuffer(), 'image/jpeg')
      await PhotoService.delete(id)
      expect(await PhotoService.getById(id)).toBeUndefined()
    })
  })

  describe('deleteByRecordId', () => {
    it('指定 recordId の写真を全て削除する', async () => {
      await PhotoService.create(1, makeBuffer(), 'image/jpeg')
      await PhotoService.create(1, makeBuffer(), 'image/jpeg')
      await PhotoService.create(2, makeBuffer(), 'image/jpeg')
      const deleted = await PhotoService.deleteByRecordId(1)
      expect(deleted).toBe(2)
      expect(await PhotoService.getByRecordId(1)).toHaveLength(0)
      expect(await PhotoService.getByRecordId(2)).toHaveLength(1)
    })
  })

  describe('toObjectURL', () => {
    it('URL.createObjectURL を呼び出して URL を返す', () => {
      const photo = { data: makeBuffer(), mimeType: 'image/jpeg' }
      const url = PhotoService.toObjectURL(photo)
      expect(url).toBe('mock-object-url')
      expect(URL.createObjectURL).toHaveBeenCalledWith(
        expect.any(Blob),
      )
    })
  })
})
