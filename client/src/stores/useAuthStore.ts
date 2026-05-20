import { create } from 'zustand'
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth'
import { auth } from '../lib/firebase'
import { AuthService } from '../services/AuthService'
import { UserService } from '../services/UserService'
import type { AppUser, UserRole } from '../types'

interface AuthState {
  firebaseUser: FirebaseUser | null
  appUser: AppUser | null
  isLoading: boolean
  isInitialized: boolean

  initialize: () => () => void
  signInWithGoogle: () => Promise<void>
  signInWithYahoo: () => Promise<void>
  signOut: () => Promise<void>
  setAppUser: (user: AppUser) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  firebaseUser: null,
  appUser: null,
  isLoading: false,
  isInitialized: false,

  initialize() {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const appUser = await UserService.getUser(firebaseUser.uid)
        set({ firebaseUser, appUser: appUser ?? null, isInitialized: true })
      } else {
        set({ firebaseUser: null, appUser: null, isInitialized: true })
      }
    })
    return unsubscribe
  },

  async signInWithGoogle() {
    set({ isLoading: true })
    try {
      await AuthService.signInWithGoogle()
    } finally {
      set({ isLoading: false })
    }
  },

  async signInWithYahoo() {
    set({ isLoading: true })
    try {
      await AuthService.signInWithYahoo()
    } finally {
      set({ isLoading: false })
    }
  },

  async signOut() {
    await AuthService.signOut()
    set({ firebaseUser: null, appUser: null })
  },

  setAppUser(user: AppUser) {
    set({ appUser: user })
  },
}))

export const selectRole = (s: AuthState): UserRole | null => s.appUser?.role ?? null
export const selectIsLoggedIn = (s: AuthState): boolean =>
  s.firebaseUser !== null && s.isInitialized
