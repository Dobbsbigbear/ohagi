import { useMemo } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts'
import type { GrowthRecord, Period } from '../../types'
import { formatXAxisDate } from '../../utils/dateUtils'

interface WeightChartProps {
  records: GrowthRecord[]
  period: Period
}

interface TooltipProps {
  active?: boolean
  payload?: Array<{ payload: { date: string; weightKg: number } }>
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload?.length) return null
  const { date, weightKg } = payload[0].payload
  const [year, month, day] = date.split('-').map(Number)
  return (
    <div className="rounded-lg bg-white px-3 py-2 shadow-md text-sm">
      <p className="text-gray-500">{`${year}年${month}月${day}日`}</p>
      <p className="font-semibold text-gray-800">{`${weightKg.toFixed(2)} kg`}</p>
    </div>
  )
}

export function WeightChart({ records, period }: WeightChartProps) {
  const chartData = useMemo(
    () =>
      records
        .slice()
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((r) => ({ date: r.date, weightKg: r.weightKg })),
    [records],
  )

  return (
    <div data-testid="weight-chart">
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={chartData} aria-label="体重グラフ">
        <XAxis
          dataKey="date"
          tickFormatter={(date: string) => formatXAxisDate(date, period)}
          interval="preserveStartEnd"
          tick={{ fontSize: 12 }}
        />
        <YAxis domain={['auto', 'auto']} unit="kg" tick={{ fontSize: 12 }} width={56} />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="weightKg"
          dot={false}
          stroke="#4f46e5"
          strokeWidth={2}
        />
      </LineChart>
    </ResponsiveContainer>
    </div>
  )
}
