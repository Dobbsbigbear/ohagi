import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as fc from 'fast-check'
import { MemoryRouter } from 'react-router-dom'
import { GraphPage } from '../GraphPage'
import { useRecordStore } from '../../stores/useRecordStore'
import type { GrowthRecord } from '../../types'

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

const renderPage = () =>
  render(
    <MemoryRouter>
      <GraphPage />
    </MemoryRouter>,
  )

beforeEach(() => {
  useRecordStore.setState({ records: [], isLoading: false, period: 'all' })
  vi.spyOn(useRecordStore.getState(), 'fetchRecords').mockResolvedValue()
})

describe('GraphPage', () => {
  describe('EmptyState 表示（全期間フィルター）', () => {
    it('records が 0 件のとき EmptyState を表示する', () => {
      renderPage()
      expect(screen.getByText('まだ記録が少なすぎます')).toBeInTheDocument()
    })

    it('records が 1 件のとき EmptyState を表示する', () => {
      useRecordStore.setState({ records: [makeRecord('2024-06-01')] })
      renderPage()
      expect(screen.getByText('まだ記録が少なすぎます')).toBeInTheDocument()
    })

    it('records が 2 件以上のとき WeightChart を表示する', () => {
      useRecordStore.setState({
        records: [makeRecord('2024-06-01'), makeRecord('2024-06-15')],
      })
      renderPage()
      expect(screen.getByTestId('line-chart')).toBeInTheDocument()
    })
  })

  describe('期間フィルターが適用された EmptyState', () => {
    it('3m フィルター適用後に該当なしの場合、別メッセージを表示する', async () => {
      const user = userEvent.setup()
      // 全期間には 2 件あるが 3ヶ月以内には 0 件
      useRecordStore.setState({
        records: [makeRecord('2020-01-01'), makeRecord('2020-02-01')],
        period: 'all',
      })
      renderPage()
      await user.click(screen.getByTestId('period-3m'))
      expect(screen.getByText('この期間に記録がありません')).toBeInTheDocument()
    })
  })

  describe('期間フィルターボタン', () => {
    it('4 つの期間ボタンが表示される', () => {
      renderPage()
      expect(screen.getByTestId('period-all')).toBeInTheDocument()
      expect(screen.getByTestId('period-6m')).toBeInTheDocument()
      expect(screen.getByTestId('period-3m')).toBeInTheDocument()
      expect(screen.getByTestId('period-1m')).toBeInTheDocument()
    })

    it('ボタンをタップすると period が変更される', async () => {
      const user = userEvent.setup()
      useRecordStore.setState({
        records: [makeRecord('2024-06-01'), makeRecord('2024-06-15')],
      })
      renderPage()
      await user.click(screen.getByTestId('period-1m'))
      expect(useRecordStore.getState().period).toBe('1m')
    })
  })

  describe('PBT: 2件以上のレコードで WeightChart が表示される', () => {
    it('fc.array minLength=2 で LineChart が表示される', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              date: fc
                .date({ min: new Date('2020-01-01'), max: new Date('2024-06-30') })
                .map((d) => d.toISOString().split('T')[0]),
              weightKg: fc.float({ min: Math.fround(0.1), max: Math.fround(20), noNaN: true }),
            }),
            { minLength: 2 },
          ),
          (items) => {
            const records = items.map((item, i) => makeRecord(item.date, item.weightKg))
            useRecordStore.setState({ records, period: 'all' })
            const { unmount } = render(
              <MemoryRouter>
                <GraphPage />
              </MemoryRouter>,
            )
            const found = screen.queryAllByTestId('line-chart').length > 0
            unmount()
            useRecordStore.setState({ records: [], period: 'all' })
            return found
          },
        ),
        { numRuns: 20 },
      )
    })
  })
})
