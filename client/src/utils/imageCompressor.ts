import imageCompression from 'browser-image-compression'
import { ServiceError } from '../types'

const COMPRESSION_OPTIONS = {
  maxSizeMB: 2,
  maxWidthOrHeight: 1920,
  useWebWorker: true,
  initialQuality: 0.8,
}

export async function compressImage(file: File): Promise<File> {
  try {
    return await imageCompression(file, {
      ...COMPRESSION_OPTIONS,
      fileType: file.type,
    })
  } catch (error) {
    console.error('[imageCompressor.compressImage]', error)
    throw new ServiceError('画像処理に失敗しました')
  }
}
