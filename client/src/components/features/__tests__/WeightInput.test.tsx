import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as fc from 'fast-check'
import { WeightInput } from '../WeightInput'
import { validateWeight } from '../../../utils/validators'

describe('WeightInput', () => {
  it('入力値が onChange で伝わる', async () => {
    const onChange = vi.fn()
    render(<WeightInput value="" onChange={onChange} error={null} />)
    await userEvent.type(screen.getByTestId('weight-input'), '3.5')
    expect(onChange).toHaveBeenCalled()
  })

  it('error が null のときエラーメッセージを表示しない', () => {
    render(<WeightInput value="3.5" onChange={vi.fn()} error={null} />)
    expect(screen.queryByTestId('weight-error')).toBeNull()
  })

  it('error がある場合にエラーメッセージを表示する', () => {
    render(<WeightInput value="" onChange={vi.fn()} error="体重を入力してください" />)
    expect(screen.getByTestId('weight-error')).toHaveTextContent('体重を入力してください')
  })

  it('disabled のとき入力フィールドが無効になる', () => {
    render(<WeightInput value="" onChange={vi.fn()} error={null} disabled />)
    expect(screen.getByTestId('weight-input')).toBeDisabled()
  })

  it('エラー時は aria-describedby が設定される', () => {
    render(<WeightInput value="" onChange={vi.fn()} error="エラー" />)
    expect(screen.getByTestId('weight-input')).toHaveAttribute('aria-describedby', 'weight-error')
  })

  describe('PBT: 有効な体重値は validateWeight が null を返す', () => {
    it('fc.float で有効値はエラーなし', () => {
      fc.assert(
        fc.property(
          fc.float({ min: Math.fround(0.01), max: Math.fround(98.99), noNaN: true }),
          (weight) => validateWeight(weight) === null,
        ),
      )
    })
  })

  describe('PBT: 無効な体重値は validateWeight がエラーを返す', () => {
    it('fc.float で 99 以上はエラー', () => {
      fc.assert(
        fc.property(
          fc.float({ min: Math.fround(99), max: Math.fround(1000), noNaN: true }),
          (weight) => validateWeight(weight) !== null,
        ),
      )
    })
  })
})
