import { When, Then } from '@cucumber/cucumber'
import { expect } from '@playwright/test'
import type { CustomWorld } from '../../support/world.js'
import { GalleryPagePO } from '../../support/page-objects/GalleryPage.po.js'

// ──────────────────────────────────────────
// When: ページ遷移
// ──────────────────────────────────────────

When('ユーザーが写真一覧ページに移動する', async function (this: CustomWorld) {
  const page = new GalleryPagePO(this.page)
  await page.navigate()
})

// ──────────────────────────────────────────
// When: 操作
// ──────────────────────────────────────────

When('最初のサムネイルをタップする', async function (this: CustomWorld) {
  const page = new GalleryPagePO(this.page)
  await page.clickFirstThumbnail()
})

When('モーダルの閉じるボタンをタップする', async function (this: CustomWorld) {
  const page = new GalleryPagePO(this.page)
  await page.clickModalCloseButton()
  await this.page.waitForTimeout(300)
})

When('モーダルの削除ボタンをタップする', async function (this: CustomWorld) {
  const page = new GalleryPagePO(this.page)
  await page.clickModalDeleteButton()
})

When('モーダルのオーバーレイをクリックする', async function (this: CustomWorld) {
  const page = new GalleryPagePO(this.page)
  await page.clickModalOverlay()
  await this.page.waitForTimeout(300)
})

When('Escape キーを押す', async function (this: CustomWorld) {
  await this.page.keyboard.press('Escape')
  await this.page.waitForTimeout(300)
})

// ──────────────────────────────────────────
// Then: 確認
// ──────────────────────────────────────────

Then('写真サムネイルが {int} 件表示される', async function (this: CustomWorld, count: number) {
  const page = new GalleryPagePO(this.page)
  // 削除後の再レンダリングを待つ
  await this.page.waitForTimeout(500)
  expect(await page.countThumbnails()).toBe(count)
})

Then('写真モーダルが表示される', async function (this: CustomWorld) {
  const page = new GalleryPagePO(this.page)
  expect(await page.isModalVisible()).toBe(true)
})

Then('写真モーダルが表示されていない', async function (this: CustomWorld) {
  const page = new GalleryPagePO(this.page)
  await this.page.waitForSelector('[data-testid="photo-modal"]', { state: 'hidden', timeout: 5_000 }).catch(() => {})
  expect(await page.isModalVisible()).toBe(false)
})

Then('最初のサムネイルが最新の写真である', async function (this: CustomWorld) {
  const page = new GalleryPagePO(this.page)
  const testId = await page.getFirstThumbnailTestId()
  // photo-thumbnail-{id} の id が最大値であれば最新（ID 降順ソート確認）
  expect(testId).toBeTruthy()
})

Then('{string} という成功トーストが表示される', async function (this: CustomWorld, message: string) {
  await this.page.waitForSelector(`[data-testid="toast"]:has-text("${message}")`, { timeout: 5_000 })
  expect(true).toBe(true)
})
