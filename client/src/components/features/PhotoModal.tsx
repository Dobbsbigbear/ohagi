import { useEffect, useState } from 'react'
import { X, Trash2 } from 'lucide-react'
import { PhotoService } from '../../services/PhotoService'
import { RecordService } from '../../services/RecordService'
import { useUIStore } from '../../stores/useUIStore'
import { LoadingSpinner } from '../ui/LoadingSpinner'
import { formatDate } from '../../utils/dateUtils'
import type { Photo, GrowthRecord } from '../../types'

interface PhotoModalProps {
  onDeleted: (photoId: number) => void
}

export function PhotoModal({ onDeleted }: PhotoModalProps) {
  const activePhotoId = useUIStore((s) => s.activePhotoId)
  const closePhoto = useUIStore((s) => s.closePhoto)
  const showConfirm = useUIStore((s) => s.showConfirm)
  const showToast = useUIStore((s) => s.showToast)

  const [photo, setPhoto] = useState<Photo | null>(null)
  const [record, setRecord] = useState<GrowthRecord | null>(null)
  const [objectUrl, setObjectUrl] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // PATTERN-14: race condition 防止 + cleanup
  useEffect(() => {
    if (activePhotoId === null) {
      setPhoto(null)
      setRecord(null)
      setObjectUrl(null)
      return
    }

    let currentUrl: string | null = null
    let cancelled = false
    setIsLoading(true)

    PhotoService.getById(activePhotoId).then(async (p) => {
      if (cancelled || !p) return
      const r = await RecordService.getById(p.recordId)
      if (cancelled) return
      const url = PhotoService.toObjectURL(p)
      currentUrl = url
      setPhoto(p)
      setRecord(r ?? null)
      setObjectUrl(url)
      setIsLoading(false)
    })

    return () => {
      cancelled = true
      if (currentUrl) URL.revokeObjectURL(currentUrl)
    }
  }, [activePhotoId])

  // Escape キーで閉じる
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activePhotoId !== null) closePhoto()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [activePhotoId, closePhoto])

  if (activePhotoId === null) return null

  const handleDelete = () => {
    if (!activePhotoId) return
    showConfirm('この写真を削除しますか？', async () => {
      await PhotoService.delete(activePhotoId)
      const deletedId = activePhotoId
      closePhoto()
      onDeleted(deletedId)
      showToast('写真を削除しました', 'success')
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={closePhoto}
      data-testid="photo-modal"
      role="dialog"
      aria-modal="true"
      aria-label="写真詳細"
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={closePhoto}
          aria-label="閉じる"
          className="absolute right-3 top-3 z-10 rounded-full bg-white/80 p-1.5 text-gray-600 hover:bg-gray-100"
        >
          <X size={20} />
        </button>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <>
            {objectUrl && (
              <img
                src={objectUrl}
                alt="写真"
                className="max-h-[60vh] w-full rounded-t-2xl object-contain"
              />
            )}

            <div className="p-4">
              {record && (
                <div className="mb-3">
                  <p className="text-sm text-gray-500">{formatDate(record.date)}</p>
                  <p className="text-xl font-bold text-gray-800">
                    {record.weightKg.toFixed(2)} kg
                  </p>
                </div>
              )}

              <button
                onClick={handleDelete}
                data-testid="photo-delete-button"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-400 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50"
              >
                <Trash2 size={16} />
                この写真を削除
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
