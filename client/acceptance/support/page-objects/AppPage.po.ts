import type { Page } from 'playwright'

// 全ページ共通の操作（BottomNav・Toast・ConfirmDialog）
export class AppPagePO {
  constructor(protected page: Page) {}

  // --- BottomNav ---
  async clickNavTab(tabName: string): Promise<void> {
    const testIdMap: Record<string, string> = {
      ホーム: 'nav-home',
      記録: 'nav-record',
      グラフ: 'nav-graph',
      タイムライン: 'nav-timeline',
      写真: 'nav-photos',
    }
    const testId = testIdMap[tabName]
    if (!testId) throw new Error(`Unknown tab name: ${tabName}`)
    await this.page.click(`[data-testid="${testId}"]`)
  }

  // --- ConfirmDialog ---
  async confirmDialogClick(button: 'OK' | 'キャンセル'): Promise<void> {
    await this.page.waitForSelector('[data-testid="confirm-dialog"]')
    if (button === 'OK') {
      await this.page.click('[data-testid="confirm-dialog"] button:has-text("OK")')
    } else {
      await this.page.click('[data-testid="confirm-dialog"] button:has-text("キャンセル")')
    }
  }

  // --- Toast ---
  async waitForToast(message: string): Promise<void> {
    await this.page.waitForSelector(`[data-testid="toast"]:has-text("${message}")`)
  }

  async isToastVisible(message: string): Promise<boolean> {
    const el = this.page.locator(`[data-testid="toast"]:has-text("${message}")`)
    return el.isVisible()
  }

  // --- EmptyState ---
  async getEmptyStateTitle(): Promise<string | null> {
    const el = this.page.locator('.text-base.font-semibold.text-gray-700')
    return el.first().textContent()
  }

  async isEmptyStateTitleVisible(text: string): Promise<boolean> {
    const el = this.page.locator(`text="${text}"`)
    return el.isVisible()
  }

  async isButtonVisible(label: string): Promise<boolean> {
    return this.page.locator(`button:has-text("${label}"), a:has-text("${label}")`).isVisible()
  }

  // --- ページタイトル確認 ---
  async getPageHeading(): Promise<string | null> {
    return this.page.locator('h1').first().textContent()
  }

  async waitForHeading(text: string): Promise<void> {
    await this.page.waitForSelector(`h1:has-text("${text}")`)
  }
}
