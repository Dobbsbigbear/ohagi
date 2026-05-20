import { describe, it, expect, beforeEach } from 'vitest'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import { LikeService } from '../LikeService'

async function clearLikes() {
  try {
    await fetch(
      'http://127.0.0.1:8080/emulator/v1/projects/demo-ohagi/databases/(default)/documents',
      { method: 'DELETE' },
    )
  } catch {
    // Emulator not running — tests will be skipped naturally via connection error
  }
}

describe('LikeService (Firestore Emulator)', () => {
  beforeEach(async () => {
    await clearLikes()
    sessionStorage.clear()
  })

  describe('getLikeCount', () => {
    it('ドキュメントが存在しない場合 0 を返す', async () => {
      const count = await LikeService.getLikeCount(999)
      expect(count).toBe(0)
    })

    it('ドキュメントが存在する場合 count を返す', async () => {
      await setDoc(doc(db, 'likes', '1'), { count: 5 })
      const count = await LikeService.getLikeCount(1)
      expect(count).toBe(5)
    })

    it('無効な recordId（0以下）の場合 0 を返す', async () => {
      expect(await LikeService.getLikeCount(0)).toBe(0)
      expect(await LikeService.getLikeCount(-1)).toBe(0)
    })
  })

  describe('increment', () => {
    it('ドキュメントが存在しない場合に新規作成して count=1 を返す', async () => {
      const count = await LikeService.increment(42)
      expect(count).toBe(1)
      const snap = await getDoc(doc(db, 'likes', '42'))
      expect(snap.exists()).toBe(true)
      expect(snap.data()?.count).toBe(1)
    })

    it('既存ドキュメントに +1 してカウントを返す', async () => {
      await setDoc(doc(db, 'likes', '2'), { count: 3 })
      const count = await LikeService.increment(2)
      expect(count).toBe(4)
    })

    it('無効な recordId でエラーを throw する', async () => {
      await expect(LikeService.increment(0)).rejects.toThrow('Invalid recordId')
    })
  })

  describe('hasLikedInSession / markLikedInSession', () => {
    it('初期状態では false を返す', () => {
      expect(LikeService.hasLikedInSession(10)).toBe(false)
    })

    it('markLikedInSession 後は true を返す', () => {
      LikeService.markLikedInSession(10)
      expect(LikeService.hasLikedInSession(10)).toBe(true)
    })

    it('別の recordId には影響しない', () => {
      LikeService.markLikedInSession(10)
      expect(LikeService.hasLikedInSession(11)).toBe(false)
    })
  })
})
