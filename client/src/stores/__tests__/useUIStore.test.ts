import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { useUIStore } from '../useUIStore'

beforeEach(() => {
  useUIStore.setState({
    toast: null,
    confirmDialog: null,
    activePhotoId: null,
    _toastTimerId: null,
  })
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('useUIStore', () => {
  describe('showToast', () => {
    it('toast をセットする', () => {
      useUIStore.getState().showToast('保存しました', 'success')
      const { toast } = useUIStore.getState()
      expect(toast?.message).toBe('保存しました')
      expect(toast?.type).toBe('success')
      expect(toast?.id).toBeTypeOf('number')
    })

    it('3000ms 後に toast が null になる', () => {
      useUIStore.getState().showToast('テスト', 'info')
      expect(useUIStore.getState().toast).not.toBeNull()

      vi.advanceTimersByTime(3000)

      expect(useUIStore.getState().toast).toBeNull()
    })

    it('連続呼び出しで前のタイマーをリセットする', () => {
      useUIStore.getState().showToast('1つ目', 'info')
      vi.advanceTimersByTime(2000)
      useUIStore.getState().showToast('2つ目', 'success')

      vi.advanceTimersByTime(2000) // 合計4000ms — 1つ目のタイマーが残っていれば消えているはず
      expect(useUIStore.getState().toast?.message).toBe('2つ目')

      vi.advanceTimersByTime(1000) // 2つ目のタイマーも完了
      expect(useUIStore.getState().toast).toBeNull()
    })
  })

  describe('hideToast', () => {
    it('toast を即座に消す', () => {
      useUIStore.getState().showToast('テスト', 'error')
      useUIStore.getState().hideToast()
      expect(useUIStore.getState().toast).toBeNull()
    })
  })

  describe('showConfirm / closeConfirm', () => {
    it('confirmDialog をセットする', () => {
      const onConfirm = vi.fn()
      useUIStore.getState().showConfirm('削除しますか？', onConfirm)
      const { confirmDialog } = useUIStore.getState()
      expect(confirmDialog?.message).toBe('削除しますか？')
      expect(confirmDialog?.onConfirm).toBe(onConfirm)
    })

    it('closeConfirm で confirmDialog が null になる', () => {
      useUIStore.getState().showConfirm('削除しますか？', vi.fn())
      useUIStore.getState().closeConfirm()
      expect(useUIStore.getState().confirmDialog).toBeNull()
    })
  })

  describe('openPhoto / closePhoto', () => {
    it('openPhoto で activePhotoId をセットする', () => {
      useUIStore.getState().openPhoto(42)
      expect(useUIStore.getState().activePhotoId).toBe(42)
    })

    it('closePhoto で activePhotoId を null にする', () => {
      useUIStore.getState().openPhoto(42)
      useUIStore.getState().closePhoto()
      expect(useUIStore.getState().activePhotoId).toBeNull()
    })
  })
})
