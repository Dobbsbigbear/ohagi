import type { GrowthRecord, Period } from '../types'

export function formatXAxisDate(dateStr: string, period: Period): string {
  const [year, month, day] = dateStr.split('-')
  if (period === '1m') return `${month}/${day}`
  if (period === '3m' || period === '6m') return `${parseInt(month)}月`
  return `${year}/${parseInt(month)}`
}

export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number)
  return `${year}年${month}月${day}日`
}

export function formatDateTime(isoStr: string): string {
  const date = new Date(isoStr)
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  return `${year}年${month}月${day}日 ${hours}:${minutes}`
}

export function filterByPeriod(
  records: GrowthRecord[],
  period: Period,
  today: Date = new Date(),
): GrowthRecord[] {
  if (period === 'all') return records

  const todayStr = today.toISOString().split('T')[0]
  const startDate = new Date(today)

  switch (period) {
    case '6m':
      startDate.setMonth(startDate.getMonth() - 6)
      break
    case '3m':
      startDate.setMonth(startDate.getMonth() - 3)
      break
    case '1m':
      startDate.setMonth(startDate.getMonth() - 1)
      break
  }

  const startStr = startDate.toISOString().split('T')[0]
  return records.filter((r) => r.date >= startStr && r.date <= todayStr)
}
