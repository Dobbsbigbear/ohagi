import { useRef } from 'react'
import { X, Camera } from 'lucide-react'
import type { Photo } from '../../types'

interface PhotoPickerProps {
  existingPhotos: Photo[]
  existingPhotoUrls: string[]
  photosToDelete: number[]
  newFiles: File[]
  newPreviewUrls: string[]
  onAddFiles: (files: File[]) => void
  onDeleteExisting: (photoId: number) => void
  onDeleteNew: (index: number) => void
  maxPhotos?: number
}

export function PhotoPicker({
  existingPhotos,
  existingPhotoUrls,
  photosToDelete,
  newFiles,
  newPreviewUrls,
  onAddFiles,
  onDeleteExisting,
  onDeleteNew,
  maxPhotos = 5,
}: PhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const visibleExisting = existingPhotos.filter((p) => !photosToDelete.includes(p.id!))
  const totalCount = visibleExisting.length + newFiles.length
  const canAdd = totalCount < maxPhotos

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? [])
    if (selected.length === 0) return
    const available = maxPhotos - totalCount
    onAddFiles(selected.slice(0, available))
    e.target.value = ''
  }

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-gray-700">
        写真（最大{maxPhotos}枚）
      </p>
      <div className="grid grid-cols-3 gap-2">
        {visibleExisting.map((photo, i) => (
          <div key={photo.id} className="relative aspect-square">
            <img
              src={existingPhotoUrls[existingPhotos.indexOf(photo)]}
              alt={`写真 ${i + 1}`}
              className="h-full w-full rounded-lg object-cover"
            />
            <button
              type="button"
              onClick={() => onDeleteExisting(photo.id!)}
              data-testid={`delete-existing-${photo.id}`}
              aria-label="写真を削除"
              className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white hover:bg-black/80"
            >
              <X size={14} />
            </button>
          </div>
        ))}

        {newPreviewUrls.map((url, i) => (
          <div key={`new-${i}`} className="relative aspect-square">
            <img
              src={url}
              alt={`新規写真 ${i + 1}`}
              className="h-full w-full rounded-lg object-cover"
            />
            <button
              type="button"
              onClick={() => onDeleteNew(i)}
              data-testid={`delete-new-${i}`}
              aria-label="写真を削除"
              className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white hover:bg-black/80"
            >
              <X size={14} />
            </button>
          </div>
        ))}

        {canAdd && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            data-testid="photo-add-button"
            className="flex aspect-square items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-gray-400 hover:border-blue-400 hover:text-blue-400"
          >
            <Camera size={24} />
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        onChange={handleFileChange}
        data-testid="photo-file-input"
        className="hidden"
      />

      <p className="mt-1 text-xs text-gray-500">
        {totalCount} / {maxPhotos} 枚
      </p>
    </div>
  )
}
