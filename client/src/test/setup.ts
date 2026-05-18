import '@testing-library/jest-dom'
import { IDBFactory } from 'fake-indexeddb'
import { vi } from 'vitest'

// fake-indexeddb で jsdom 環境の IndexedDB を有効化
globalThis.indexedDB = new IDBFactory()

// ObjectURL API のモック（jsdom は未実装）
globalThis.URL.createObjectURL = vi.fn(() => 'mock-object-url')
globalThis.URL.revokeObjectURL = vi.fn()
