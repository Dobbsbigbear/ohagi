import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  collection,
  getCountFromServer,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { AppUser, UserRole } from '../types'

export const UserService = {
  async getUser(uid: string): Promise<AppUser | undefined> {
    const snap = await getDoc(doc(db, 'users', uid))
    return snap.exists() ? (snap.data() as AppUser) : undefined
  },

  async createUser(uid: string, data: Omit<AppUser, 'uid'>): Promise<void> {
    await setDoc(doc(db, 'users', uid), { ...data, uid })
  },

  async updateRole(uid: string, role: UserRole): Promise<void> {
    await updateDoc(doc(db, 'users', uid), { role })
  },

  async deleteUser(uid: string): Promise<void> {
    await deleteDoc(doc(db, 'users', uid))
  },

  async getAllUsers(): Promise<AppUser[]> {
    const snap = await getDocs(collection(db, 'users'))
    return snap.docs.map((d) => d.data() as AppUser)
  },

  async isFirstUser(): Promise<boolean> {
    const snap = await getCountFromServer(collection(db, 'users'))
    return snap.data().count === 0
  },
}
