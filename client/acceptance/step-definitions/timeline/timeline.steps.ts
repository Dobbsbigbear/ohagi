import { When, Then } from '@cucumber/cucumber'
import { expect } from '@playwright/test'
import type { CustomWorld } from '../../support/world.js'
import { TimelinePagePO } from '../../support/page-objects/TimelinePage.po.js'

// ──────────────────────────────────────────
// When: ページ遷移
// ──────────────────────────────────────────

When('ユーザーがタイムラインページに移動する', async function (this: CustomWorld) {
  const page = new TimelinePagePO(this.page)
  await page.navigate()
})

// ──────────────────────────────────────────
// When: 操作
// ──────────────────────────────────────────

When('最初の記録の削除ボタンをタップする', async function (this: CustomWorld) {
  const page = new TimelinePagePO(this.page)
  await page.clickFirstDeleteButton()
})

When('最初の記録の編集ボタンをタップする', async function (this: CustomWorld) {
  const page = new TimelinePagePO(this.page)
  await page.clickFirstEditButton()
})

When('"もっと読む" ボタンをタップする', async function (this: CustomWorld) {
  const page = new TimelinePagePO(this.page)
  await page.clickLoadMore()
})

// ──────────────────────────────────────────
// Then: 確認
// ──────────────────────────────────────────

Then('記録カードが {int} 件表示される', async function (this: CustomWorld, count: number) {
  const page = new TimelinePagePO(this.page)
  // 削除後のリスト更新を待つ
  await this.page.waitForTimeout(500)
  expect(await page.countRecordCards()).toBe(count)
})

Then('"もっと読む" ボタンが表示される', async function (this: CustomWorld) {
  const page = new TimelinePagePO(this.page)
  expect(await page.isLoadMoreButtonVisible()).toBe(true)
})

Then('"もっと読む" ボタンが表示されない', async function (this: CustomWorld) {
  const page = new TimelinePagePO(this.page)
  expect(await page.isLoadMoreButtonVisible()).toBe(false)
})

Then('記録フォームページが表示される', async function (this: CustomWorld) {
  const page = new TimelinePagePO(this.page)
  expect(await page.isRecordFormVisible()).toBe(true)
})
