import { IWorldOptions, World, setWorldConstructor } from '@cucumber/cucumber'
import type { Browser, BrowserContext, Page } from 'playwright'

export class CustomWorld extends World {
  browser!: Browser
  context!: BrowserContext
  page!: Page

  // ステップ間で共有するデータ
  seededRecordIds: number[] = []
  seededPhotoIds: number[] = []
  lastError?: Error

  constructor(options: IWorldOptions) {
    super(options)
  }
}

setWorldConstructor(CustomWorld)
