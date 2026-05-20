export interface GrowthRecord {
  id?: number
  date: string // YYYY-MM-DD
  weightKg: number
  notes?: string
  createdAt: string // ISO 8601
  updatedAt: string // ISO 8601
}

export interface Photo {
  id?: number
  recordId: number
  data: ArrayBuffer
  mimeType: string // 'image/jpeg' | 'image/png' | 'image/webp'
  sizeBytes: number
  createdAt: string // ISO 8601
}

export interface Profile {
  id: 1
  name: string
  birthDate?: string // YYYY-MM-DD
  updatedAt: string // ISO 8601
}

export type Period = 'all' | '6m' | '3m' | '1m'

export type ToastType = 'success' | 'error' | 'info'

export interface ToastState {
  message: string
  type: ToastType
  id: number
}

export interface ConfirmDialogState {
  message: string
  onConfirm: () => void
}

export interface PaginatedResult<T> {
  records: T[]
  total: number
}

export interface StorageStatus {
  available: boolean
  usageBytes?: number
  quotaBytes?: number
  usageRatio?: number
  isWarning: boolean
}

export type NewRecord = Omit<GrowthRecord, 'id'>
export type UpdateRecord = Omit<GrowthRecord, 'id' | 'createdAt'>

export class ServiceError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ServiceError'
  }
}

// --- Auth & User (Unit 1) ---

export type UserRole = 'viewer' | 'poster' | 'admin'

export interface AppUser {
  uid: string
  nickname: string
  email: string
  role: UserRole
  createdAt: string // ISO 8601
}

// --- Likes (Unit 3) ---

export interface LikeDoc {
  count: number
}
