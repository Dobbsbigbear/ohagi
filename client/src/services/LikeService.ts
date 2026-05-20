import { doc, getDoc, setDoc, increment } from 'firebase/firestore'
import { db } from '../lib/firebase'

const SESSION_KEY_PREFIX = 'liked_record_'

function likeRef(recordId: number) {
  return doc(db, 'likes', String(recordId))
}

export const LikeService = {
  async getLikeCount(recordId: number): Promise<number> {
    if (typeof recordId !== 'number' || recordId <= 0) return 0
    try {
      const snap = await getDoc(likeRef(recordId))
      if (!snap.exists()) return 0
      return (snap.data() as { count: number }).count ?? 0
    } catch {
      return 0
    }
  },

  async increment(recordId: number): Promise<number> {
    if (typeof recordId !== 'number' || recordId <= 0) {
      throw new Error('Invalid recordId')
    }
    await setDoc(likeRef(recordId), { count: increment(1) }, { merge: true })
    const snap = await getDoc(likeRef(recordId))
    return (snap.data() as { count: number }).count ?? 1
  },

  hasLikedInSession(recordId: number): boolean {
    try {
      return sessionStorage.getItem(`${SESSION_KEY_PREFIX}${recordId}`) !== null
    } catch {
      return false
    }
  },

  markLikedInSession(recordId: number): void {
    try {
      sessionStorage.setItem(`${SESSION_KEY_PREFIX}${recordId}`, '1')
    } catch {
      // sessionStorage unavailable (e.g. private mode on some browsers) — ignore
    }
  },
}
