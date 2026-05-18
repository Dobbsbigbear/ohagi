import { useEffect, useState } from 'react'
import { PhotoService } from '../../services/PhotoService'

interface PhotoThumbnailProps {
  photoId: number
  onClick: (photoId: number) => void
  alt?: string
}

export function PhotoThumbnail({ photoId, onClick, alt }: PhotoThumbnailProps) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let currentUrl: string | null = null
    let cancelled = false

    PhotoService.getById(photoId).then((photo) => {
      if (cancelled || !photo) return
      const url = PhotoService.toObjectURL(photo)
      currentUrl = url
      setObjectUrl(url)
      setIsLoading(false)
    })

    return () => {
      cancelled = true
      if (currentUrl) URL.revokeObjectURL(currentUrl)
    }
  }, [photoId])

  if (isLoading) {
    return (
      <div
        className="h-full w-full animate-pulse bg-gray-200"
        aria-busy="true"
        data-testid={`photo-thumbnail-loading-${photoId}`}
      />
    )
  }

  return (
    <img
      src={objectUrl ?? undefined}
      alt={alt ?? '記録写真'}
      onClick={() => onClick(photoId)}
      className="h-full w-full cursor-pointer object-cover"
      data-testid={`photo-thumbnail-${photoId}`}
    />
  )
}
