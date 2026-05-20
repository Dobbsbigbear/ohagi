import { useEffect, useState } from 'react'
import { Heart } from 'lucide-react'
import { LikeService } from '../../services/LikeService'
import { useUIStore } from '../../stores/useUIStore'

interface LikeButtonProps {
  recordId: number
}

export function LikeButton({ recordId }: LikeButtonProps) {
  const showToast = useUIStore((s) => s.showToast)
  const [count, setCount] = useState(0)
  const [liked, setLiked] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    LikeService.getLikeCount(recordId).then(setCount).catch(() => {})
    setLiked(LikeService.hasLikedInSession(recordId))
  }, [recordId])

  const handleClick = async () => {
    if (liked || isLoading) return
    setIsLoading(true)
    try {
      const newCount = await LikeService.increment(recordId)
      LikeService.markLikedInSession(recordId)
      setCount(newCount)
      setLiked(true)
    } catch {
      showToast('いいねに失敗しました', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button
      data-testid={`like-button-${recordId}`}
      onClick={() => void handleClick()}
      disabled={liked || isLoading}
      aria-label={`いいね、${count}件`}
      aria-pressed={liked}
      className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs transition-colors disabled:cursor-not-allowed ${
        liked
          ? 'text-pink-500'
          : 'text-gray-400 hover:text-pink-500'
      } ${isLoading ? 'opacity-50' : ''}`}
    >
      <Heart
        size={16}
        fill={liked ? 'currentColor' : 'none'}
        stroke="currentColor"
      />
      <span data-testid={`like-count-${recordId}`}>{count}</span>
    </button>
  )
}
