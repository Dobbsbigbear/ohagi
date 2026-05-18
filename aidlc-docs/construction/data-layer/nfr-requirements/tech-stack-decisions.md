# 技術スタック決定 — Unit 1: データ層

---

## TSD-01: IndexedDB ラッパー — Dexie.js v4

### 決定
`dexie@^4.x` を採用する。

### 理由

| 評価軸 | Dexie.js | 生の IndexedDB API |
|-------|---------|------------------|
| API の使いやすさ | Promise/async-await ネイティブ対応 | コールバックベースで煩雑 |
| クエリ表現 | `.where().between().toArray()` 等の直感的 API | 手動でカーソル管理 |
| TypeScript サポート | 型定義組み込み | 手動型定義が必要 |
| スキーマバージョン管理 | `version(N).stores({...}).upgrade(tx => {...})` | 手動で `onupgradeneeded` 実装 |
| 数千件クエリ性能 | インデックス活用で高速 | 同等（低レベル API の薄いラッパー） |
| バンドルサイズ | 〜23KB gzip | 0 KB（ブラウザ組み込み） |

**判定**: バンドルサイズの小差よりも DX（開発者体験）と保守性を優先して Dexie.js を採用。

### 採用バージョン
```json
"dexie": "^4.0.8"
```

---

## TSD-02: グローバル状態管理 — Zustand v4

### 決定
`zustand@^4.x` を採用する（Application Design 承認済み）。

### 理由

| 評価軸 | Zustand | Redux Toolkit | React Context + useReducer |
|-------|---------|--------------|--------------------------|
| ボイラープレート | 最小 | 中程度 | 最小〜中程度 |
| 非同期アクション | サードパーティ不要 | Redux-Thunk 標準 | 手動実装 |
| DevTools | Redux DevTools 対応 | Redux DevTools 標準 | なし（デフォルト） |
| バンドルサイズ | 〜2KB gzip | 〜12KB gzip | 0KB |
| TypeScript | ◎ | ◎ | ○ |

**判定**: シングルデベロッパー・フロントエンドのみのプロジェクトで Zustand の軽量性・シンプルさが最適。

### 採用バージョン
```json
"zustand": "^4.5.2"
```

---

## TSD-03: 画像圧縮 — browser-image-compression v2

### 決定
`browser-image-compression@^2.x` を採用する。

### 理由
- Web Worker を使ってメインスレッドをブロックしない（`useWebWorker: true`）
- `maxSizeMB: 2` を指定するだけで 2MB 制限を担保できる
- JPEG・PNG・WebP に対応
- TypeScript 型定義付き

### 設定パラメータ
```typescript
const compressOptions = {
  maxSizeMB: 2,
  maxWidthOrHeight: 1920,
  useWebWorker: true,
  fileType: file.type,
  initialQuality: 0.8,
};
```

### 採用バージョン
```json
"browser-image-compression": "^2.0.2"
```

---

## TSD-04: テストランナー — Vitest v1

### 決定
`vitest@^1.x` を採用する。

### 理由
- Vite と同じ設定ファイルを共有できる（`vite.config.ts` に統合）
- ES Modules ネイティブ対応
- Jest 互換 API（学習コスト低）
- `@vitest/ui` でブラウザから結果確認可能
- fake-indexeddb と組み合わせてサービス層のユニットテストが容易

### テスト環境設定
```typescript
// vite.config.ts
test: {
  environment: 'jsdom',
  setupFiles: ['./src/test/setup.ts'],
}
```

### 採用バージョン
```json
"vitest": "^1.6.0",
"@vitest/ui": "^1.6.0",
"jsdom": "^24.0.0"
```

---

## TSD-05: プロパティベーステスト — fast-check v3

### 決定
`fast-check@^3.x` を採用する（PBT 拡張機能・全適用）。

### 理由
- TypeScript ネイティブサポート
- `fc.property`・`fc.asyncProperty` で Vitest と自然に統合
- `fc.float`・`fc.string`・`fc.date` 等の豊富な Arbitrary
- シュリンキング（最小失敗ケースの自動特定）
- `fc.record` でオブジェクト型のテストデータ生成が容易

### Unit 1 での適用箇所
```
validators         → fc.float, fc.string でバリデーション境界値テスト
dateUtils          → fc.date, fc.constantFrom でフィルタリングプロパティテスト
imageCompressor    → fc.webBlob でサイズプロパティテスト（統合テスト）
RecordService      → fc.record でラウンドトリッププロパティテスト（fake-indexeddb 使用）
```

### 採用バージョン
```json
"fast-check": "^3.19.0"
```

---

## TSD-06: IndexedDB モック — fake-indexeddb v5

### 決定
`fake-indexeddb@^5.x` をテスト専用に採用する。

### 理由
- jsdom 環境では IndexedDB が利用できないため
- Dexie.js と組み合わせてサービス層の完全な統合テストが可能
- テストごとに独立した DB インスタンスを作成できる

### テスト設定例
```typescript
// src/test/setup.ts
import { IDBFactory } from 'fake-indexeddb';
globalThis.indexedDB = new IDBFactory();
```

### 採用バージョン
```json
"fake-indexeddb": "^5.0.2"
```

---

## TSD-07: 追加技術スタック（RecordService ページネーション対応）

### 決定
RecordService に `getPaginated` メソッドを追加する（NFR-01 ページネーション要件対応）。

### 実装アプローチ
Dexie.js の `.offset(n).limit(m)` を使用：

```typescript
async getPaginated(page: number, pageSize = 50): Promise<{ records: GrowthRecord[]; total: number }> {
  const total = await db.records.count();
  const records = await db.records
    .orderBy('date')
    .reverse()
    .offset(page * pageSize)
    .limit(pageSize)
    .toArray();
  return { records, total };
}
```

---

## 確定技術スタック一覧（Unit 1 関連）

| 技術 | バージョン | 用途 | 決定根拠 |
|-----|----------|------|---------|
| Dexie.js | ^4.0.8 | IndexedDB ラッパー | TSD-01 |
| Zustand | ^4.5.2 | グローバル状態管理 | TSD-02 |
| browser-image-compression | ^2.0.2 | 写真圧縮（2MB制限） | TSD-03 |
| Vitest | ^1.6.0 | テストランナー | TSD-04 |
| fast-check | ^3.19.0 | PBT（全適用） | TSD-05 |
| fake-indexeddb | ^5.0.2 | テスト用 IndexedDB モック | TSD-06 |
| TypeScript | ^5.x | 型安全 | Application Design 確定済み |
