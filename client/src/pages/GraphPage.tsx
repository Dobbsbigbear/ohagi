import { useEffect } from 'react'
import { BarChart2 } from 'lucide-react'
import { useRecordStore, selectFilteredRecords } from '../stores/useRecordStore'
import { WeightChart } from '../components/features/WeightChart'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
import type { Period } from '../types'

const PERIODS: { label: string; value: Period }[] = [
  { label: '全期間', value: 'all' },
  { label: '6ヶ月', value: '6m' },
  { label: '3ヶ月', value: '3m' },
  { label: '1ヶ月', value: '1m' },
]

export function GraphPage() {
  const records = useRecordStore((s) => s.records)
  const isLoading = useRecordStore((s) => s.isLoading)
  const period = useRecordStore((s) => s.period)
  const setPeriod = useRecordStore((s) => s.setPeriod)
  const fetchRecords = useRecordStore((s) => s.fetchRecords)
  const filteredRecords = useRecordStore(selectFilteredRecords)

  useEffect(() => {
    if (records.length === 0) fetchRecords()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="p-4">
      <h1 className="mb-4 text-xl font-bold text-gray-800">体重グラフ</h1>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <>
          <div className="mb-4 flex gap-2">
            {PERIODS.map(({ label, value }) => (
              <button
                key={value}
                data-testid={`period-${value}`}
                onClick={() => setPeriod(value)}
                className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                  period === value
                    ? 'bg-indigo-600 text-white'
                    : 'border border-indigo-600 text-indigo-600 hover:bg-indigo-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {filteredRecords.length < 2 ? (
            <EmptyState
              icon={<BarChart2 className="text-gray-300" size={48} />}
              title={
                period === 'all'
                  ? 'まだ記録が少なすぎます'
                  : 'この期間に記録がありません'
              }
              description={
                period === 'all'
                  ? '2件以上記録してください。'
                  : '期間を変更してみてください。'
              }
            />
          ) : (
            <WeightChart records={filteredRecords} period={period} />
          )}
        </>
      )}
    </div>
  )
}
