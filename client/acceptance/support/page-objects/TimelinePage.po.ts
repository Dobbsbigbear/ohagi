import type { Page } from 'playwright'
import { AppPagePO } from './AppPage.po.js'

export class TimelinePagePO extends AppPagePO {
  constructor(page: Page) {
    super(page)
  }

  async navigate(): Promise<void> {
    await this.clickNavTab('タイムライン')
    await this.waitForHeading('タイムライン')
    // ローディング完了を待つ
    await this.page.waitForSelector('.animate-spin', { state: 'hidden', timeout: 10_000 }).catch(() => {})
  }

  async countRecordCards(): Promise<number> {
    return this.page.locator('[data-testid^="record-card-"]').count()
  }

  async clickFirstDeleteButton(): Promise<void> {
    await this.page.locator('[data-testid^="delete-button-"]').first().click()
  }

  async clickFirstEditButton(): Promise<void> {
    await this.page.locator('[data-testid^="edit-button-"]').first().click()
  }

  async isLoadMoreButtonVisible(): Promise<boolean> {
    return this.page.locator('[data-testid="load-more-button"]').isVisible()
  }

  async clickLoadMore(): Promise<void> {
    await this.page.click('[data-testid="load-more-button"]')
    // 読み込み完了を待つ
    await this.page.waitForSelector('[data-testid="load-more-button"].disabled\\:opacity-50', {
      state: 'hidden',
      timeout: 10_000,
    }).catch(() => {})
  }

  async isRecordFormVisible(): Promise<boolean> {
    // RecordFormPage には「体重を記録」または「記録を編集」の見出しがある
    try {
      await this.page.waitForSelector('h1:has-text("体重を記録"), h1:has-text("記録を編集")', { timeout: 5_000 })
      return true
    } catch {
      return false
    }
  }
}
