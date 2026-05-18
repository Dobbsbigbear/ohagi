import type { StorageStatus } from '../types'

const WARNING_THRESHOLD = 0.8

export async function checkStorageQuota(): Promise<StorageStatus> {
  if (!('storage' in navigator) || !('estimate' in navigator.storage)) {
    return { available: false, isWarning: false }
  }
  try {
    const { usage = 0, quota = 0 } = await navigator.storage.estimate()
    const usageRatio = quota > 0 ? usage / quota : 0
    return {
      available: true,
      usageBytes: usage,
      quotaBytes: quota,
      usageRatio,
      isWarning: usageRatio > WARNING_THRESHOLD,
    }
  } catch (error) {
    console.error('[storageMonitor.checkStorageQuota]', error)
    return { available: false, isWarning: false }
  }
}
