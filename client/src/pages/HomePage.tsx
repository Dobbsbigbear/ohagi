import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PlusCircle } from 'lucide-react'
import { useRecordStore, selectLatestRecord } from '../stores/useRecordStore'
import { useProfileStore } from '../stores/useProfileStore'
import { PhotoService } from '../services/PhotoService'
import { formatDate } from '../utils/dateUtils'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
import type { Photo } from '../types'

export function HomePage() {
  const navigate = useNavigate()
  const isLoading = useRecordStore((s) => s.isLoading)
  const fetchRecords = useRecordStore((s) => s.fetchRecords)
  const latestRecord = useRecordStore(selectLatestRecord)
  const profile = useProfileStore((s) => s.profile)
  const fetchProfile = useProfileStore((s) => s.fetchProfile)

  const [latestPhoto, setLatestPhoto] = useState<Photo | null>(null)
  const [latestPhotoUrl, setLatestPhotoUrl] = useState<string | null>(null)

  useEffect(() => {
    fetchRecords()
    fetchProfile()
  }, [fetchRecords, fetchProfile])

  useEffect(() => {
    if (!latestRecord?.id) {
      setLatestPhoto(null)
      setLatestPhotoUrl(null)
      return
    }
    let url: string | null = null
    PhotoService.getByRecordId(latestRecord.id).then((photos) => {
      if (photos[0]) {
        url = PhotoService.toObjectURL(photos[0])
        setLatestPhoto(photos[0])
        setLatestPhotoUrl(url)
      }
    })
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [latestRecord?.id])

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!latestRecord) {
    return (
      <div className="flex min-h-[80vh] flex-col">
        <header className="px-4 pt-8 pb-4">
          <h1 className="text-xl font-bold text-gray-800">
            {profile?.name ?? 'おはぎ'}の成長記録
          </h1>
        </header>
        <EmptyState
          title="まだ記録がありません"
          description="最初の体重を記録してみましょう"
          action={{ label: '記録を追加', onClick: () => navigate('/record') }}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <header className="px-4 pt-8 pb-4">
        <h1 className="text-xl font-bold text-gray-800">
          {profile?.name ?? 'おはぎ'}の成長記録
        </h1>
      </header>

      {latestPhotoUrl && (
        <div className="mx-4 aspect-square overflow-hidden rounded-2xl">
          <img
            src={latestPhotoUrl}
            alt={`${profile?.name ?? 'おはぎ'}の最新写真`}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <section className="mx-4 mt-4 rounded-xl bg-white p-4 shadow-sm" data-testid="latest-record">
        <p className="text-sm text-gray-500">{formatDate(latestRecord.date)}</p>
        <p className="mt-1 text-3xl font-bold text-gray-800">
          {latestRecord.weightKg}
          <span className="ml-1 text-lg font-normal text-gray-500">kg</span>
        </p>
        {latestRecord.notes && (
          <p className="mt-2 text-sm text-gray-600">{latestRecord.notes}</p>
        )}
      </section>

      <div className="mx-4 mt-4">
        <button
          onClick={() => navigate('/record')}
          data-testid="add-record-button"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-base font-semibold text-white hover:bg-blue-700"
        >
          <PlusCircle size={20} />
          記録を追加
        </button>
      </div>
    </div>
  )
}
