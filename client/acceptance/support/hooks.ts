import { Before, After, setDefaultTimeout } from '@cucumber/cucumber'
import { chromium } from 'playwright'
import type { CustomWorld } from './world.js'

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:5173'

// タイムアウト: CI 環境では遅くなるため余裕を持たせる
setDefaultTimeout(30_000)

Before(async function (this: CustomWorld) {
  this.browser = await chromium.launch({ headless: true })
  this.context = await this.browser.newContext()
  this.page = await this.context.newPage()

  // アプリを開いてから IndexedDB をクリアして再ロード
  await this.page.goto(BASE_URL)
  await clearDatabase(this.page)
  await this.page.reload()
  await this.page.waitForLoadState('networkidle')

  this.seededRecordIds = []
  this.seededPhotoIds = []
})

After(async function (this: CustomWorld) {
  await this.context.close()
  await this.browser.close()
})

async function clearDatabase(page: import('playwright').Page): Promise<void> {
  await page.evaluate(() => {
    return new Promise<void>((resolve) => {
      const req = indexedDB.deleteDatabase('OhagiDB')
      req.onsuccess = () => resolve()
      req.onerror = () => resolve() // DB が存在しない場合も正常終了
    })
  })
}
