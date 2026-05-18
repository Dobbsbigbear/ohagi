# 統合テスト手順

## 概要

おはぎアプリはフロントエンド専用 SPA（IndexedDB 永続化）であるため、
従来のサービス間通信を伴う統合テストは存在しない。

代わりに以下の「ユニット間統合」をユニットテストのレベルで検証する。

---

## 統合テストシナリオ（Vitest で実行済み）

### シナリオ A: RecordService → useRecordStore → UI 連携

| テスト対象 | 検証内容 | テストファイル |
|-----------|---------|--------------|
| `addRecord` → Store 更新 → `selectFilteredRecords` | 記録追加後にグラフ用セレクターが即時反映 | `useRecordStore.test.ts` |
| `deleteRecord` → cascade → PhotoService | 記録削除時に写真も削除される | `useRecordStore.test.ts` |
| `setPeriod` → `selectFilteredRecords` | 期間変更がセレクターに即時反映 | `useRecordStore.test.ts` |

### シナリオ B: PhotoService → PhotoThumbnail → PATTERN-02

| テスト対象 | 検証内容 | テストファイル |
|-----------|---------|--------------|
| `getById` → `toObjectURL` → `revokeObjectURL` | ObjectURL ライフサイクルの完結 | `PhotoThumbnail.test.tsx` |
| `activePhotoId` → PhotoModal → `delete` → `closePhoto` | 削除フローのステップ順序 | `PhotoModal.test.tsx` |

### シナリオ C: TimelinePage → RecordStore 連携

| テスト対象 | 検証内容 | テストファイル |
|-----------|---------|--------------|
| 削除後 UI と Store の両方が更新される | ローカル `records` 配列と Store の同期 | `TimelinePage.test.tsx` |

---

## 統合テストの実行

上記シナリオはすべてユニットテストに含まれているため、
以下のコマンドで実行する：

```bash
cd client
npm run test:run
```

---

## 将来のバックエンド追加時の統合テスト計画

`server/` にバックエンドが追加された場合は以下を追加する：

1. **API 通信テスト**: `msw`（Mock Service Worker）を使用してネットワーク層をモック
2. **契約テスト**: API スキーマのバリデーション
3. **認証フロー**: トークンの取得・更新・失効の連携確認
