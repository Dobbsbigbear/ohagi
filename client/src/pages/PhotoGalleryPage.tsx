import { useEffect, useState } from 'react'
import { Images } from 'lucide-react'
import { PhotoService } from '../services/PhotoService'
import { useUIStore } from '../stores/useUIStore'
import { PhotoThumbnail } from '../components/features/PhotoThumbnail'
import { PhotoModal } from '../components/features/PhotoModal'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'

export function PhotoGalleryPage() {
  const openPhoto = useUIStore((s) => s.openPhoto)
  const activePhotoId = useUIStore((s) => s.activePhotoId)

  const [photoIds, setPhotoIds] = useState<Array<{ id: number; recordId: number }>>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    PhotoService.getAllPhotoIds().then((photos) => {
      const sorted = [...photos].sort((a, b) => b.id - a.id)
      setPhotoIds(sorted)
      setIsLoading(false)
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handlePhotoDeleted = (deletedId: number) => {
    setPhotoIds((prev) => prev.filter((p) => p.id !== deletedId))
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="p-4">
      <h1 className="mb-4 text-xl font-bold text-gray-800">写真一覧</h1>

      {photoIds.length === 0 ? (
        <EmptyState
          icon={<Images className="text-gray-300" size={48} />}
          title="写真がありません"
          description="記録に写真を添付してみましょう"
        />
      ) : (
        <div className="grid grid-cols-3 gap-1">
          {photoIds.map(({ id }) => (
            <div key={id} className="aspect-square overflow-hidden">
              <PhotoThumbnail
                photoId={id}
                onClick={openPhoto}
                alt="記録写真"
              />
            </div>
          ))}
        </div>
      )}

      {activePhotoId !== null && <PhotoModal onDeleted={handlePhotoDeleted} />}
    </div>
  )
}
