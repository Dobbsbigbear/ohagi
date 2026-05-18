interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
}

const SIZE = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-2',
  lg: 'w-12 h-12 border-4',
}

export function LoadingSpinner({ size = 'md' }: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-label="読み込み中"
      className={`${SIZE[size]} animate-spin rounded-full border-gray-300 border-t-blue-600`}
    />
  )
}
