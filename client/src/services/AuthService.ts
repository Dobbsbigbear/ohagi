import {
  GoogleAuthProvider,
  OAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  type UserCredential,
} from 'firebase/auth'
import { auth } from '../lib/firebase'

const googleProvider = new GoogleAuthProvider()
const yahooProvider = new OAuthProvider('yahoo.com')

export const AuthService = {
  signInWithGoogle(): Promise<UserCredential> {
    return signInWithPopup(auth, googleProvider)
  },

  signInWithYahoo(): Promise<UserCredential> {
    return signInWithPopup(auth, yahooProvider)
  },

  signOut(): Promise<void> {
    return firebaseSignOut(auth)
  },

  getCurrentUser() {
    return auth.currentUser
  },
}
