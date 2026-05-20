import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import * as fc from 'fast-check'
import { WeightChart } from '../WeightChart'
import type { GrowthRecord } from '../../../types'

// PATTERN-13: Recharts モック
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  LineChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="line-chart">{children}</div>
  ),
  Line: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
}))

const makeRecord = (date: string, weightKg = 3.5): GrowthRecord => ({
  id: Math.random(),
  date,
  weightKg,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

describe('WeightChart', () => {
  it('records が 2 件以上あるとき LineChart を表示する', () => {
    const records = [makeRecord('2024-01-01'), makeRecord('2024-02-01')]
    render(<WeightChart records={records} period="all" />)
    expect(screen.getByTestId('line-chart')).toBeInTheDocument()
  })

  it('period を変えても LineChart が表示される', () => {
    const records = [makeRecord('2024-05-01'), makeRecord('2024-05-15')]
    render(<WeightChart records={records} period="1m" />)
    expect(screen.getByTestId('line-chart')).toBeInTheDocument()
  })

  describe('PBT: 2件以上のレコードで常に LineChart が表示される', () => {
    it('fc.array minLength=2 で LineChart が表示される', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              date: fc
                .date({ min: new Date('2020-01-01'), max: new Date('2024-12-31') })
                .map((d) => d.toISOString().split('T')[0]),
              weightKg: fc.float({ min: Math.fround(0.1), max: Math.fround(50), noNaN: true }),
            }),
            { minLength: 2 },
          ),
          (items) => {
            const records = items.map((item, i) => ({
              id: i,
              date: item.date,
              weightKg: item.weightKg,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }))
            const { unmount } = render(<WeightChart records={records} period="all" />)
            const found = screen.queryAllByTestId('line-chart').length > 0
            unmount()
            return found
          },
        ),
      )
    })
  })
})
