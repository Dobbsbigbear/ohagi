import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('../../services/AuthService', () => ({
  AuthService: {
    signInWithGoogle: vi.fn(),
    signInWithYahoo: vi.fn(),
    signOut: vi.fn().mockResolvedValue(undefined),
    getCurrentUser: vi.fn().mockReturnValue(null),
  },
}))

vi.mock('../../services/UserService', () => ({
  UserService: {
    getUser: vi.fn(),
    createUser: vi.fn().mockResolvedValue(undefined),
    isFirstUser: vi.fn().mockResolvedValue(false),
  },
}))

vi.mock('firebase/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('firebase/auth')>()
  return { ...actual, onAuthStateChanged: vi.fn() }
})

import { onAuthStateChanged } from 'firebase/auth'
import { AuthService } from '../../services/AuthService'
import { UserService } from '../../services/UserService'
import { useAuthStore } from '../useAuthStore'
import type { AppUser } from '../../types'

const mockUser: AppUser = {
  uid: 'test-uid',
  nickname: 'テスト',
  email: 'test@example.com',
  role: 'poster',
  createdAt: '2026-01-01T00:00:00Z',
}

beforeEach(() => {
  vi.clearAllMocks()
  useAuthStore.setState({
    firebaseUser: null,
    appUser: null,
    isLoading: false,
    isInitialized: false,
  })
})

describe('useAuthStore', () => {
  describe('initialize', () => {
    it('onAuthStateChanged サブスクリプションを開始し unsubscribe を返す', () => {
      const unsubscribe = vi.fn()
      vi.mocked(onAuthStateChanged).mockReturnValue(unsubscribe as never)

      const cleanup = useAuthStore.getState().initialize()

      expect(onAuthStateChanged).toHaveBeenCalledOnce()
      expect(cleanup).toBe(unsubscribe)
    })

    it('ログイン済みユーザーがいる場合 appUser を取得してストアを更新する', async () => {
      const firebaseUser = { uid: 'test-uid', email: 'test@example.com' }
      vi.mocked(UserService.getUser).mockResolvedValueOnce(mockUser)
      vi.mocked(onAuthStateChanged).mockImplementation((_auth, callback) => {
        ;(callback as (u: unknown) => void)(firebaseUser)
        return vi.fn() as never
      })

      useAuthStore.getState().initialize()
      await new Promise((r) => setTimeout(r, 0))

      const { firebaseUser: fbUser, appUser, isInitialized } = useAuthStore.getState()
      expect(fbUser).toBe(firebaseUser)
      expect(appUser).toBe(mockUser)
      expect(isInitialized).toBe(true)
    })

    it('未ログイン時は firebaseUser と appUser が null になる', async () => {
      vi.mocked(onAuthStateChanged).mockImplementation((_auth, callback) => {
        ;(callback as (u: null) => void)(null)
        return vi.fn() as never
      })

      useAuthStore.getState().initialize()
      await new Promise((r) => setTimeout(r, 0))

      const { firebaseUser, appUser, isInitialized } = useAuthStore.getState()
      expect(firebaseUser).toBeNull()
      expect(appUser).toBeNull()
      expect(isInitialized).toBe(true)
    })
  })

  describe('signInWithGoogle', () => {
    it('signInWithGoogle 実行中は isLoading が true になる', async () => {
      let resolvePromise!: () => void
      vi.mocked(AuthService.signInWithGoogle).mockReturnValueOnce(
        new Promise((r) => { resolvePromise = r as () => void }),
      )

      const promise = useAuthStore.getState().signInWithGoogle()
      expect(useAuthStore.getState().isLoading).toBe(true)

      resolvePromise()
      await promise
      expect(useAuthStore.getState().isLoading).toBe(false)
    })

    it('エラーが発生しても isLoading が false に戻る', async () => {
      vi.mocked(AuthService.signInWithGoogle).mockRejectedValueOnce(new Error('popup blocked'))

      await expect(useAuthStore.getState().signInWithGoogle()).rejects.toThrow()
      expect(useAuthStore.getState().isLoading).toBe(false)
    })
  })

  describe('signOut', () => {
    it('signOut 後に firebaseUser と appUser が null になる', async () => {
      useAuthStore.setState({ firebaseUser: {} as never, appUser: mockUser })

      await useAuthStore.getState().signOut()

      const { firebaseUser, appUser } = useAuthStore.getState()
      expect(firebaseUser).toBeNull()
      expect(appUser).toBeNull()
    })
  })

  describe('setAppUser', () => {
    it('appUser を直接更新できる', () => {
      useAuthStore.getState().setAppUser(mockUser)
      expect(useAuthStore.getState().appUser).toBe(mockUser)
    })
  })
})
