import { When, Then } from '@cucumber/cucumber'
import { expect } from '@playwright/test'
import type { CustomWorld } from '../../support/world.js'

When('{string} タブをタップする', async function (this: CustomWorld, tabName: string) {
  const testIdMap: Record<string, string> = {
    ホーム: 'nav-home',
    記録: 'nav-record',
    グラフ: 'nav-graph',
    タイムライン: 'nav-timeline',
    写真: 'nav-photos',
  }
  const testId = testIdMap[tabName]
  if (!testId) throw new Error(`Unknown tab: ${tabName}`)
  await this.page.click(`[data-testid="${testId}"]`)
})

Then('{string} が表示される', async function (this: CustomWorld, pageTitle: string) {
  await this.page.waitForSelector(`h1:has-text("${pageTitle}")`, { timeout: 10_000 })
  const heading = this.page.locator('h1').first()
  expect(await heading.textContent()).toContain(pageTitle)
})
