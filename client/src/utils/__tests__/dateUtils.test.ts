import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import { formatDate, formatDateTime, filterByPeriod, formatXAxisDate } from '../dateUtils'
import type { GrowthRecord, Period } from '../../types'

const makeRecord = (date: string): GrowthRecord => ({
  id: 1,
  date,
  weightKg: 3.0,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

describe('formatDate', () => {
  it('YYYY-MM-DD を 年月日 形式に変換する', () => {
    expect(formatDate('2024-01-15')).toBe('2024年1月15日')
  })
  it('ゼロパディングを除去する', () => {
    expect(formatDate('2024-03-05')).toBe('2024年3月5日')
  })
})

describe('formatDateTime', () => {
  it('ISO 文字列を 年月日 HH:MM 形式に変換する', () => {
    const result = formatDateTime('2024-06-15T09:05:00.000Z')
    expect(result).toMatch(/2024年/)
    expect(result).toMatch(/月/)
    expect(result).toMatch(/日/)
    expect(result).toMatch(/\d{2}:\d{2}$/)
  })
})

describe('filterByPeriod', () => {
  const today = new Date('2024-06-15')
  const records = [
    makeRecord('2024-06-15'), // 今日
    makeRecord('2024-05-16'), // 1ヶ月以内
    makeRecord('2024-03-16'), // 3ヶ月以内
    makeRecord('2023-12-20'), // 6ヶ月以内
    makeRecord('2023-06-10'), // 6ヶ月超
  ]

  it("'all' は全件返す", () => {
    expect(filterByPeriod(records, 'all', today)).toHaveLength(5)
  })

  it("'1m' は1ヶ月以内のみ返す", () => {
    const result = filterByPeriod(records, '1m', today)
    expect(result.every((r) => r.date >= '2024-05-15')).toBe(true)
  })

  it("'3m' は3ヶ月以内のみ返す", () => {
    const result = filterByPeriod(records, '3m', today)
    expect(result.every((r) => r.date >= '2024-03-15')).toBe(true)
  })

  it("'6m' は6ヶ月以内のみ返す", () => {
    const result = filterByPeriod(records, '6m', today)
    expect(result.every((r) => r.date >= '2023-12-15')).toBe(true)
  })

  it('空配列を渡すと空配列を返す', () => {
    expect(filterByPeriod([], '1m', today)).toHaveLength(0)
  })

  describe("PBT: 'all' は常に入力と同数を返す", () => {
    it('fc.array でレコード数が変わらない', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              date: fc.date({ min: new Date('2020-01-01'), max: new Date('2024-12-31') }).map(
                (d) => d.toISOString().split('T')[0],
              ),
            }),
          ),
          (dates) => {
            const recs = dates.map((d) => makeRecord(d.date))
            return filterByPeriod(recs, 'all', today).length === recs.length
          },
        ),
      )
    })
  })

  describe('PBT: period フィルタは結果が入力以下になる', () => {
    it('fc.constantFrom で各期間のフィルタ結果は全件以下', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.date({ min: new Date('2020-01-01'), max: new Date('2024-12-31') }).map(
              (d) => makeRecord(d.toISOString().split('T')[0]),
            ),
          ),
          fc.constantFrom<Period>('1m', '3m', '6m'),
          (recs, period) => {
            return filterByPeriod(recs, period, today).length <= recs.length
          },
        ),
      )
    })
  })
})

describe('formatXAxisDate', () => {
  it("period='1m' は MM/DD 形式を返す", () => {
    expect(formatXAxisDate('2024-06-05', '1m')).toBe('06/05')
  })

  it("period='3m' は M月 形式を返す（ゼロパディングなし）", () => {
    expect(formatXAxisDate('2024-06-15', '3m')).toBe('6月')
  })

  it("period='6m' は M月 形式を返す", () => {
    expect(formatXAxisDate('2024-01-10', '6m')).toBe('1月')
  })

  it("period='all' は YYYY/M 形式を返す", () => {
    expect(formatXAxisDate('2024-06-15', 'all')).toBe('2024/6')
  })

  it("period='all' で月のゼロパディングを除去する", () => {
    expect(formatXAxisDate('2024-01-15', 'all')).toBe('2024/1')
  })

  describe('PBT: YYYY-MM-DD 文字列に対して常に文字列を返す', () => {
    it('全期間で結果が空文字列にならない', () => {
      fc.assert(
        fc.property(
          fc.date({ min: new Date('2020-01-01'), max: new Date('2030-12-31') }).map(
            (d) => d.toISOString().split('T')[0],
          ),
          fc.constantFrom<Period>('1m', '3m', '6m', 'all'),
          (dateStr, period) => {
            const result = formatXAxisDate(dateStr, period)
            return typeof result === 'string' && result.length > 0
          },
        ),
      )
    })
  })
})
