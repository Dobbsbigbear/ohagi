import { create } from 'zustand'
import type { ToastState, ToastType, ConfirmDialogState } from '../types'

interface UIState {
  toast: ToastState | null
  confirmDialog: ConfirmDialogState | null
  activePhotoId: number | null
  _toastTimerId: ReturnType<typeof setTimeout> | null
  showToast: (message: string, type: ToastType) => void
  hideToast: () => void
  showConfirm: (message: string, onConfirm: () => void) => void
  closeConfirm: () => void
  openPhoto: (photoId: number) => void
  closePhoto: () => void
}

export const useUIStore = create<UIState>((set, get) => ({
  toast: null,
  confirmDialog: null,
  activePhotoId: null,
  _toastTimerId: null,

  showToast: (message, type) => {
    const { _toastTimerId } = get()
    if (_toastTimerId) clearTimeout(_toastTimerId)
    const id = Date.now()
    const timerId = setTimeout(() => {
      set({ toast: null, _toastTimerId: null })
    }, 3000)
    set({ toast: { message, type, id }, _toastTimerId: timerId })
  },

  hideToast: () => {
    const { _toastTimerId } = get()
    if (_toastTimerId) clearTimeout(_toastTimerId)
    set({ toast: null, _toastTimerId: null })
  },

  showConfirm: (message, onConfirm) => set({ confirmDialog: { message, onConfirm } }),
  closeConfirm: () => set({ confirmDialog: null }),
  openPhoto: (photoId) => set({ activePhotoId: photoId }),
  closePhoto: () => set({ activePhotoId: null }),
}))
