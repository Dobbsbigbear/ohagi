import { describe, it, expect, vi, beforeEach } from 'vitest'

// signInWithPopup requires browser UI — mock it
vi.mock('firebase/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('firebase/auth')>()
  return {
    ...actual,
    signInWithPopup: vi.fn(),
    signOut: vi.fn().mockResolvedValue(undefined),
  }
})

import { signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth'
import { AuthService } from '../AuthService'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('AuthService', () => {
  describe('signInWithGoogle', () => {
    it('GoogleAuthProvider で signInWithPopup を呼び出す', async () => {
      const mockCredential = { user: { uid: 'test-uid' } }
      vi.mocked(signInWithPopup).mockResolvedValueOnce(mockCredential as never)

      const result = await AuthService.signInWithGoogle()

      expect(signInWithPopup).toHaveBeenCalledOnce()
      expect(result).toBe(mockCredential)
    })

    it('signInWithPopup が失敗したらエラーを伝播する', async () => {
      const error = Object.assign(new Error('popup blocked'), { code: 'auth/popup-blocked' })
      vi.mocked(signInWithPopup).mockRejectedValueOnce(error)

      await expect(AuthService.signInWithGoogle()).rejects.toMatchObject({
        code: 'auth/popup-blocked',
      })
    })
  })

  describe('signInWithYahoo', () => {
    it('OAuthProvider(yahoo.com) で signInWithPopup を呼び出す', async () => {
      vi.mocked(signInWithPopup).mockResolvedValueOnce({ user: { uid: 'y-uid' } } as never)

      await AuthService.signInWithYahoo()

      expect(signInWithPopup).toHaveBeenCalledOnce()
      const [, provider] = vi.mocked(signInWithPopup).mock.calls[0]
      expect((provider as { providerId?: string }).providerId).toBe('yahoo.com')
    })
  })

  describe('signOut', () => {
    it('firebase signOut を呼び出す', async () => {
      await AuthService.signOut()
      expect(firebaseSignOut).toHaveBeenCalledOnce()
    })
  })

  describe('getCurrentUser', () => {
    it('null を返す（テスト環境では未ログイン）', () => {
      const user = AuthService.getCurrentUser()
      expect(user).toBeNull()
    })
  })
})
