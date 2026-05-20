import { describe, it, expect, beforeEach } from 'vitest'
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import { UserService } from '../UserService'
import type { AppUser } from '../../types'

const PROJECT_ID = 'demo-ohagi'

async function clearFirestoreUsers() {
  const snap = await getDocs(collection(db, 'users'))
  await Promise.all(snap.docs.map((d) => deleteDoc(doc(db, 'users', d.id))))
}

const makeUser = (overrides: Partial<AppUser> = {}): Omit<AppUser, 'uid'> => ({
  nickname: 'テストユーザー',
  email: 'test@example.com',
  role: 'viewer',
  createdAt: new Date().toISOString(),
  ...overrides,
})

beforeEach(async () => {
  // Firestore Emulator のデータをリセット
  try {
    await fetch(
      `http://127.0.0.1:8080/emulator/v1/projects/${PROJECT_ID}/databases/(default)/documents`,
      { method: 'DELETE' },
    )
  } catch {
    // Emulator が起動していない場合はスキップ（clearFirestoreUsers でフォールバック）
    await clearFirestoreUsers()
  }
})

describe('UserService', () => {
  describe('createUser / getUser', () => {
    it('作成したユーザーを uid で取得できる', async () => {
      await UserService.createUser('uid-001', makeUser())
      const user = await UserService.getUser('uid-001')

      expect(user).toBeDefined()
      expect(user?.nickname).toBe('テストユーザー')
      expect(user?.uid).toBe('uid-001')
    })

    it('存在しない uid は undefined を返す', async () => {
      const user = await UserService.getUser('non-existent')
      expect(user).toBeUndefined()
    })
  })

  describe('updateRole', () => {
    it('ロールを更新できる', async () => {
      await UserService.createUser('uid-002', makeUser({ role: 'viewer' }))
      await UserService.updateRole('uid-002', 'poster')

      const user = await UserService.getUser('uid-002')
      expect(user?.role).toBe('poster')
    })
  })

  describe('deleteUser', () => {
    it('ユーザーを削除するとgetUserがundefinedを返す', async () => {
      await UserService.createUser('uid-003', makeUser())
      await UserService.deleteUser('uid-003')

      const user = await UserService.getUser('uid-003')
      expect(user).toBeUndefined()
    })
  })

  describe('getAllUsers', () => {
    it('全ユーザーを取得できる', async () => {
      await UserService.createUser('uid-a', makeUser({ nickname: 'ユーザーA' }))
      await UserService.createUser('uid-b', makeUser({ nickname: 'ユーザーB' }))

      const users = await UserService.getAllUsers()
      expect(users).toHaveLength(2)
    })
  })

  describe('isFirstUser', () => {
    it('ユーザーが0件なら true を返す', async () => {
      expect(await UserService.isFirstUser()).toBe(true)
    })

    it('ユーザーが1件以上なら false を返す', async () => {
      await UserService.createUser('uid-x', makeUser())
      expect(await UserService.isFirstUser()).toBe(false)
    })
  })
})
