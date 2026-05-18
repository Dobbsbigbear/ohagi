import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useRecordStore } from '../stores/useRecordStore'
import { useUIStore } from '../stores/useUIStore'
import { PhotoService } from '../services/PhotoService'
import { RecordService } from '../services/RecordService'
import { compressImage } from '../utils/imageCompressor'
import { validateWeight } from '../utils/validators'
import { WeightInput } from '../components/features/WeightInput'
import { PhotoPicker } from '../components/features/PhotoPicker'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
import type { Photo } from '../types'

const MAX_PHOTOS = 5

export function RecordFormPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const editId = searchParams.get('id')
  const isEditMode = editId !== null

  const addRecord = useRecordStore((s) => s.addRecord)
  const updateRecord = useRecordStore((s) => s.updateRecord)
  const showToast = useUIStore((s) => s.showToast)

  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0])
  const [weightKg, setWeightKg] = useState('')
  const [notes, setNotes] = useState('')
  const [weightError, setWeightError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const [existingPhotos, setExistingPhotos] = useState<Photo[]>([])
  const [existingPhotoUrls, setExistingPhotoUrls] = useState<string[]>([])
  const [photosToDelete, setPhotosToDelete] = useState<number[]>([])
  const [newFiles, setNewFiles] = useState<File[]>([])
  const [newPreviewUrls, setNewPreviewUrls] = useState<string[]>([])

  useEffect(() => {
    if (!isEditMode) return
    const loadData = async () => {
      setIsLoading(true)
      try {
        const record = await RecordService.getById(Number(editId))
        if (!record) { navigate('/', { replace: true }); return }
        setDate(record.date)
        setWeightKg(String(record.weightKg))
        setNotes(record.notes ?? '')
        const photos = await PhotoService.getByRecordId(record.id!)
        const urls = photos.map(PhotoService.toObjectURL)
        setExistingPhotos(photos)
        setExistingPhotoUrls(urls)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [editId, isEditMode, navigate])

  // PATTERN-02: アンマウント時に全 ObjectURL を解放
  useEffect(() => {
    return () => {
      existingPhotoUrls.forEach(URL.revokeObjectURL)
      newPreviewUrls.forEach(URL.revokeObjectURL)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleAddFiles = (files: File[]) => {
    const previews = files.map((f) => URL.createObjectURL(f))
    setNewFiles((prev) => [...prev, ...files])
    setNewPreviewUrls((prev) => [...prev, ...previews])
  }

  const handleDeleteExisting = (photoId: number) => {
    setPhotosToDelete((prev) => [...prev, photoId])
  }

  const handleDeleteNew = (index: number) => {
    URL.revokeObjectURL(newPreviewUrls[index])
    setNewFiles((prev) => prev.filter((_, i) => i !== index))
    setNewPreviewUrls((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    if (isSubmitting) return

    // PATTERN-05: Input Validation ゲート
    const error = validateWeight(weightKg)
    if (error) { setWeightError(error); return }

    // PATTERN-08: 送信ゲート
    setIsSubmitting(true)
    try {
      if (isEditMode) {
        // PATTERN-09: 差分保存（削除 → 追加 → 更新）
        for (const id of photosToDelete) {
          await PhotoService.delete(id)
        }
        const compressed = await Promise.all(newFiles.map(compressImage))
        for (const file of compressed) {
          const buf = await file.arrayBuffer()
          await PhotoService.create(Number(editId), buf, file.type)
        }
        await updateRecord(Number(editId), { date, weightKg: parseFloat(weightKg), notes })
        showToast('記録を更新しました', 'success')
      } else {
        const now = new Date().toISOString()
        await addRecord({ date, weightKg: parseFloat(weightKg), notes, createdAt: now, updatedAt: now })
        // addRecord はストアの records 配列先頭に追加する
        const newRecordId = useRecordStore.getState().records[0]?.id
        if (newRecordId && newFiles.length > 0) {
          const compressed = await Promise.all(newFiles.map(compressImage))
          for (const file of compressed) {
            const buf = await file.arrayBuffer()
            await PhotoService.create(newRecordId, buf, file.type)
          }
        }
        showToast('記録を保存しました', 'success')
      }
      navigate('/timeline')
    } catch {
      showToast('保存に失敗しました', 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const visibleExistingCount = existingPhotos.filter((p) => !photosToDelete.includes(p.id!)).length
  const totalPhotos = visibleExistingCount + newFiles.length

  return (
    <div className="px-4 py-6">
      <h1 className="mb-6 text-xl font-bold text-gray-800">
        {isEditMode ? '記録を編集' : '記録を追加'}
      </h1>

      <div className="space-y-5">
        <div>
          <label htmlFor="record-date" className="block text-sm font-medium text-gray-700">
            記録日
          </label>
          <input
            id="record-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            data-testid="record-date"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>

        <WeightInput
          value={weightKg}
          onChange={(v) => { setWeightKg(v); setWeightError(null) }}
          error={weightError}
          disabled={isSubmitting}
        />

        <div>
          <label htmlFor="record-notes" className="block text-sm font-medium text-gray-700">
            メモ（任意）
          </label>
          <textarea
            id="record-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            maxLength={500}
            data-testid="record-notes"
            placeholder="気づいたことを記録..."
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>

        <PhotoPicker
          existingPhotos={existingPhotos}
          existingPhotoUrls={existingPhotoUrls}
          photosToDelete={photosToDelete}
          newFiles={newFiles}
          newPreviewUrls={newPreviewUrls}
          onAddFiles={(files) => {
            const available = MAX_PHOTOS - totalPhotos
            if (available <= 0) {
              showToast(`写真は最大${MAX_PHOTOS}枚まで添付できます`, 'error')
              return
            }
            handleAddFiles(files.slice(0, available))
          }}
          onDeleteExisting={handleDeleteExisting}
          onDeleteNew={handleDeleteNew}
          maxPhotos={MAX_PHOTOS}
        />
      </div>

      <div className="mt-8 flex gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          data-testid="cancel-button"
          className="flex-1 rounded-xl border border-gray-300 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          キャンセル
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          data-testid="save-button"
          className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {isSubmitting && <LoadingSpinner size="sm" />}
          {isSubmitting ? '保存中...' : '保存'}
        </button>
      </div>
    </div>
  )
}
