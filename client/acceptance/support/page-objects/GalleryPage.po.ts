import type { Page } from 'playwright'
import { AppPagePO } from './AppPage.po.js'

export class GalleryPagePO extends AppPagePO {
  constructor(page: Page) {
    super(page)
  }

  async navigate(): Promise<void> {
    await this.clickNavTab('写真')
    await this.waitForHeading('写真一覧')
    await this.page.waitForSelector('.animate-spin', { state: 'hidden', timeout: 10_000 }).catch(() => {})
    // サムネイルのロード完了を待つ（loading placeholder が消えるまで）
    await this.page.waitForSelector('[data-testid^="photo-thumbnail-loading-"]', {
      state: 'hidden',
      timeout: 15_000,
    }).catch(() => {})
  }

  async countThumbnails(): Promise<number> {
    // ロード済みサムネイルのみカウント（loading- プレフィックスを除外）
    return this.page
      .locator('[data-testid^="photo-thumbnail-"]:not([data-testid^="photo-thumbnail-loading-"])')
      .count()
  }

  async clickFirstThumbnail(): Promise<void> {
    await this.page
      .locator('[data-testid^="photo-thumbnail-"]:not([data-testid^="photo-thumbnail-loading-"])')
      .first()
      .click()
    await this.page.waitForSelector('[data-testid="photo-modal"]', { timeout: 10_000 })
  }

  async getFirstThumbnailTestId(): Promise<string | null> {
    return this.page
      .locator('[data-testid^="photo-thumbnail-"]:not([data-testid^="photo-thumbnail-loading-"])')
      .first()
      .getAttribute('data-testid')
  }

  // --- モーダル操作 ---
  async isModalVisible(): Promise<boolean> {
    return this.page.locator('[data-testid="photo-modal"]').isVisible()
  }

  async clickModalCloseButton(): Promise<void> {
    await this.page.click('[data-testid="photo-modal"] button[aria-label="閉じる"]')
  }

  async clickModalDeleteButton(): Promise<void> {
    await this.page.click('[data-testid="photo-delete-button"]')
  }

  async clickModalOverlay(): Promise<void> {
    // オーバーレイ（photo-modal の最外 div）をクリック
    await this.page.locator('[data-testid="photo-modal"]').click({ position: { x: 5, y: 5 } })
  }

  async pressEscape(): Promise<void> {
    await this.page.keyboard.press('Escape')
  }
}
