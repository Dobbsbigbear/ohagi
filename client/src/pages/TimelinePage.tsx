import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { List, Pencil, Trash2 } from 'lucide-react'
import { RecordService } from '../services/RecordService'
import { PhotoService } from '../services/PhotoService'
import { useRecordStore } from '../stores/useRecordStore'
import { useUIStore } from '../stores/useUIStore'
import { useAuthStore } from '../stores/useAuthStore'
import { PhotoThumbnail } from '../components/features/PhotoThumbnail'
import { LikeButton } from '../components/features/LikeButton'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
import { formatDate } from '../utils/dateUtils'
import type { GrowthRecord } from '../types'

const PAGE_SIZE = 50

interface RecordCardProps {
  record: GrowthRecord
  photoId: number | undefined
  onEdit: (id: number) => void
  onDelete: (id: number) => void
  isEditable: boolean
}

function RecordCard({ record, photoId, onEdit, onDelete, isEditable }: RecordCardProps) {
  return (
    <div
      data-testid={`record-card-${record.id}`}
      className="rounded-xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="flex items-center gap-3 p-3">
        <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
          {photoId !== undefined && (
            <PhotoThumbnail photoId={photoId} onClick={() => {}} alt="記録写真" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm text-gray-500">{formatDate(record.date)}</p>
          <p className="text-lg font-semibold text-gray-800">{record.weightKg.toFixed(2)} kg</p>
          {record.notes && (
            <p className="mt-0.5 truncate text-xs text-gray-400">{record.notes}</p>
          )}
        </div>

        {isEditable && (
          <div className="flex flex-col gap-1">
            <button
              data-testid={`edit-button-${record.id}`}
              onClick={() => onEdit(record.id!)}
              aria-label="記録を編集"
              className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
            >
              <Pencil size={18} />
            </button>
            <button
              data-testid={`delete-button-${record.id}`}
              onClick={() => onDelete(record.id!)}
              aria-label="記録を削除"
              className="rounded-lg p-2 text-red-500 hover:bg-red-50"
            >
              <Trash2 size={18} />
            </button>
          </div>
        )}
      </div>

      <div className="border-t border-gray-100 px-3 py-1">
        <LikeButton recordId={record.id!} />
      </div>
    </div>
  )
}

export function TimelinePage() {
  const navigate = useNavigate()
  const deleteRecord = useRecordStore((s) => s.deleteRecord)
  const showConfirm = useUIStore((s) => s.showConfirm)
  const appUser = useAuthStore((s) => s.appUser)
  const isPoster = appUser?.role === 'poster' || appUser?.role === 'admin'

  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [records, setRecords] = useState<GrowthRecord[]>([])
  const [photoIdMap, setPhotoIdMap] = useState<Map<number, number>>(new Map())
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  useEffect(() => {
    Promise.all([
      RecordService.getPaginated(0, PAGE_SIZE),
      PhotoService.getAllPhotoIds(),
    ]).then(([{ records: initial, total: t }, photos]) => {
      setRecords(initial)
      setTotal(t)
      setPhotoIdMap(new Map(photos.map((p) => [p.recordId, p.id])))
      setIsLoading(false)
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleLoadMore = async () => {
    setIsLoadingMore(true)
    const nextPage = page + 1
    const { records: more } = await RecordService.getPaginated(nextPage, PAGE_SIZE)
    setRecords((prev) => [...prev, ...more])
    setPage(nextPage)
    setIsLoadingMore(false)
  }

  const handleEdit = (id: number) => {
    navigate(`/record?id=${id}`)
  }

  const handleDelete = (id: number) => {
    showConfirm('この記録を削除しますか？', async () => {
      await deleteRecord(id)
      setRecords((prev) => prev.filter((r) => r.id !== id))
      setTotal((prev) => prev - 1)
    })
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
      <h1 className="mb-4 text-xl font-bold text-gray-800">タイムライン</h1>

      {total === 0 ? (
        <EmptyState
          icon={<List className="text-gray-300" size={48} />}
          title="まだ記録がありません"
          action={isPoster ? { label: '記録を追加', onClick: () => navigate('/record') } : undefined}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {records.map((record) => (
            <RecordCard
              key={record.id}
              record={record}
              photoId={photoIdMap.get(record.id!)}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isEditable={isPoster}
            />
          ))}

          {records.length < total && (
            <button
              data-testid="load-more-button"
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className="mt-2 w-full rounded-xl border border-indigo-600 py-3 text-sm font-medium text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
            >
              {isLoadingMore ? <LoadingSpinner size="sm" /> : 'もっと読む'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
