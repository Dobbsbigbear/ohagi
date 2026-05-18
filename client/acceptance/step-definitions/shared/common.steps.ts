import { Given, Then } from '@cucumber/cucumber'
import { expect } from '@playwright/test'
import type { CustomWorld } from '../../support/world.js'
import { seedRecords } from '../../support/helpers/seed-data.js'
import { seedRecordWithPhoto } from '../../support/helpers/seed-data.js'

// ──────────────────────────────────────────
// Given: アプリ起動
// ──────────────────────────────────────────

Given('アプリケーションが起動している', async function (this: CustomWorld) {
  // hooks.ts の Before でアプリを開いているため、ここでは存在確認のみ
  await this.page.waitForSelector('body')
})

// ──────────────────────────────────────────
// Given: データシード（記録）
// ──────────────────────────────────────────

Given('体重記録が {int} 件存在する', async function (this: CustomWorld, count: number) {
  if (count === 0) return // DB は Before で既にクリア済み
  await seedRecords(this.page, count)
})

Given('6ヶ月以前の体重記録が {int} 件存在する', async function (this: CustomWorld, count: number) {
  // 6ヶ月 + 10日 前のデータとして挿入（1ヶ月フィルターに引っかからない）
  await seedRecords(this.page, count, 190)
})

// ──────────────────────────────────────────
// Given: データシード（写真）
// ──────────────────────────────────────────

Given('写真が {int} 件存在する', async function (this: CustomWorld, count: number) {
  if (count === 0) return
  await seedRecordWithPhoto(this.page, count)
})

// ──────────────────────────────────────────
// Then: 汎用メッセージ確認
// ──────────────────────────────────────────

Then('{string} というメッセージが表示される', async function (this: CustomWorld, text: string) {
  await this.page.waitForSelector(`text="${text}"`, { timeout: 10_000 })
  const el = this.page.locator(`text="${text}"`)
  expect(await el.isVisible()).toBe(true)
})

Then('{string} というメッセージが表示されていない', async function (this: CustomWorld, text: string) {
  const el = this.page.locator(`text="${text}"`)
  expect(await el.isVisible()).toBe(false)
})

Then('{string} というメッセージの成功トーストが表示される', async function (this: CustomWorld, text: string) {
  await this.page.waitForSelector(`[data-testid="toast"]:has-text("${text}")`, { timeout: 5_000 })
  expect(true).toBe(true)
})

// ──────────────────────────────────────────
// Then: ConfirmDialog 操作（共通）
// ──────────────────────────────────────────

Given('確認ダイアログで {string} をタップする', async function (this: CustomWorld, button: string) {
  await this.page.waitForSelector('[data-testid="confirm-dialog"]', { timeout: 5_000 })
  const buttonText = button === 'OK' ? 'OK' : 'キャンセル'
  await this.page.click(`[data-testid="confirm-dialog"] button:has-text("${buttonText}")`)
})

// ──────────────────────────────────────────
// Then: ボタン表示確認
// ──────────────────────────────────────────

Then('{string} ボタンが表示される', async function (this: CustomWorld, label: string) {
  const el = this.page.locator(`button:has-text("${label}"), a:has-text("${label}")`)
  expect(await el.isVisible()).toBe(true)
})

Then('{string} ボタンが表示されない', async function (this: CustomWorld, label: string) {
  const el = this.page.locator(`button:has-text("${label}"), a:has-text("${label}")`)
  expect(await el.isVisible()).toBe(false)
})
