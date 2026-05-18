import type { Page } from 'playwright'
import { AppPagePO } from './AppPage.po.js'

const PERIOD_LABEL_TO_TESTID: Record<string, string> = {
  全期間: 'period-all',
  '6ヶ月': 'period-6m',
  '3ヶ月': 'period-3m',
  '1ヶ月': 'period-1m',
}

export class GraphPagePO extends AppPagePO {
  constructor(page: Page) {
    super(page)
  }

  async navigate(): Promise<void> {
    await this.clickNavTab('グラフ')
    await this.waitForHeading('体重グラフ')
  }

  async clickPeriodButton(label: string): Promise<void> {
    const testId = PERIOD_LABEL_TO_TESTID[label]
    if (!testId) throw new Error(`Unknown period label: ${label}`)
    await this.page.click(`[data-testid="${testId}"]`)
  }

  async isPeriodButtonActive(label: string): Promise<boolean> {
    const testId = PERIOD_LABEL_TO_TESTID[label]
    if (!testId) throw new Error(`Unknown period label: ${label}`)
    const btn = this.page.locator(`[data-testid="${testId}"]`)
    // アクティブなボタンは bg-indigo-600 クラスを持つ
    const cls = await btn.getAttribute('class') ?? ''
    return cls.includes('bg-indigo-600')
  }

  async isChartVisible(): Promise<boolean> {
    return this.page.locator('[data-testid="weight-chart"]').isVisible()
  }
}
