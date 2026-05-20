import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import { validateWeight, validateProfile } from '../validators'

describe('validateWeight', () => {
  describe('null / undefined / empty', () => {
    it('null は必須エラー', () => {
      expect(validateWeight(null)).not.toBeNull()
    })
    it('undefined は必須エラー', () => {
      expect(validateWeight(undefined)).not.toBeNull()
    })
    it('空文字は必須エラー', () => {
      expect(validateWeight('')).not.toBeNull()
    })
  })

  describe('不正な値', () => {
    it('NaN 文字列はエラー', () => {
      expect(validateWeight('abc')).not.toBeNull()
    })
    it('0 はエラー', () => {
      expect(validateWeight(0)).not.toBeNull()
    })
    it('負数はエラー', () => {
      expect(validateWeight(-1)).not.toBeNull()
    })
    it('99 以上はエラー', () => {
      expect(validateWeight(99)).not.toBeNull()
      expect(validateWeight(100)).not.toBeNull()
    })
  })

  describe('正常値', () => {
    it('0.1 は valid', () => {
      expect(validateWeight(0.1)).toBeNull()
    })
    it('3.45 は valid', () => {
      expect(validateWeight(3.45)).toBeNull()
    })
    it('98.9 は valid', () => {
      expect(validateWeight(98.9)).toBeNull()
    })
    it('文字列の数値も valid', () => {
      expect(validateWeight('5.5')).toBeNull()
    })
  })

  describe('PBT: 有効範囲 (0, 99) は常に null を返す', () => {
    it('fc.float で有効体重はエラーなし', () => {
      fc.assert(
        fc.property(
          fc.float({ min: Math.fround(0.01), max: Math.fround(98.99), noNaN: true }),
          (weight) => validateWeight(weight) === null,
        ),
      )
    })
  })

  describe('PBT: 境界外は常にエラーを返す', () => {
    it('fc.float で 99 以上はエラーあり', () => {
      fc.assert(
        fc.property(
          fc.float({ min: Math.fround(99), max: Math.fround(1e6), noNaN: true }),
          (weight) => validateWeight(weight) !== null,
        ),
      )
    })

    it('fc.float で 0 以下はエラーあり', () => {
      fc.assert(
        fc.property(
          fc.float({ min: Math.fround(-1e6), max: Math.fround(0), noNaN: true }),
          (weight) => validateWeight(weight) !== null,
        ),
      )
    })
  })
})

describe('validateProfile', () => {
  describe('name バリデーション', () => {
    it('空文字はエラー', () => {
      const errors = validateProfile({ name: '' })
      expect(errors.name).toBeDefined()
    })
    it('スペースのみはエラー', () => {
      const errors = validateProfile({ name: '   ' })
      expect(errors.name).toBeDefined()
    })
    it('51文字以上はエラー', () => {
      const errors = validateProfile({ name: 'a'.repeat(51) })
      expect(errors.name).toBeDefined()
    })
    it('50文字はエラーなし', () => {
      const errors = validateProfile({ name: 'a'.repeat(50) })
      expect(errors.name).toBeUndefined()
    })
    it('通常の名前はエラーなし', () => {
      const errors = validateProfile({ name: 'おはぎ' })
      expect(errors.name).toBeUndefined()
    })
  })

  describe('birthDate バリデーション', () => {
    it('未来日付はエラー', () => {
      const future = new Date()
      future.setDate(future.getDate() + 1)
      const dateStr = future.toISOString().split('T')[0]
      const errors = validateProfile({ name: 'おはぎ', birthDate: dateStr })
      expect(errors.birthDate).toBeDefined()
    })
    it('過去日付はエラーなし', () => {
      const errors = validateProfile({ name: 'おはぎ', birthDate: '2020-01-01' })
      expect(errors.birthDate).toBeUndefined()
    })
    it('birthDate 未指定はエラーなし', () => {
      const errors = validateProfile({ name: 'おはぎ' })
      expect(errors.birthDate).toBeUndefined()
    })
  })

  describe('PBT: 1〜50文字の name は常に name エラーなし', () => {
    it('fc.string で有効 name はエラーなし', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 }).filter((s) => s.trim().length > 0),
          (name) => {
            const errors = validateProfile({ name })
            return errors.name === undefined
          },
        ),
      )
    })
  })

  describe('PBT: 51文字以上の name は常に name エラーあり', () => {
    it('fc.string で長すぎる name はエラーあり', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 51, maxLength: 200 }),
          (name) => {
            const errors = validateProfile({ name })
            return errors.name !== undefined
          },
        ),
      )
    })
  })
})
