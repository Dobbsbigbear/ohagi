import { When, Then, And } from '@cucumber/cucumber'
import { expect } from '@playwright/test'
import type { CustomWorld } from '../../support/world.js'
import { GraphPagePO } from '../../support/page-objects/GraphPage.po.js'

// ──────────────────────────────────────────
// When: ページ遷移
// ──────────────────────────────────────────

When('ユーザーがグラフページに移動する', async function (this: CustomWorld) {
  const page = new GraphPagePO(this.page)
  await page.navigate()
})

// ──────────────────────────────────────────
// When / And: フィルター操作
// ──────────────────────────────────────────

When('{string} ボタンをタップする', async function (this: CustomWorld, label: string) {
  const page = new GraphPagePO(this.page)
  await page.clickPeriodButton(label)
})

// ──────────────────────────────────────────
// Then: グラフ・EmptyState 確認
// ──────────────────────────────────────────

Then('体重グラフが表示される', async function (this: CustomWorld) {
  await this.page.waitForSelector('[data-testid="weight-chart"]', { timeout: 10_000 })
  expect(await this.page.locator('[data-testid="weight-chart"]').isVisible()).toBe(true)
})

Then('{string} ボタンがアクティブになっている', async function (this: CustomWorld, label: string) {
  const page = new GraphPagePO(this.page)
  expect(await page.isPeriodButtonActive(label)).toBe(true)
})
