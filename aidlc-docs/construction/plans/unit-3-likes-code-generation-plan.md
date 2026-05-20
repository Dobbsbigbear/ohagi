# Unit 3: いいね機能 — Code Generation Plan

## ユニットコンテキスト

- **担当ストーリー**: US-14（いいね機能）、US-05（タイムライン更新）
- **依存**: Unit 1（firebase.ts・db・useUIStore）
- **新規ファイル**: 2件
- **変更ファイル**: 2件
- **テストファイル**: 3件

## 実行計画

- [x] Step 1: `client/src/types/index.ts` を変更（LikeDoc 型追加）
- [x] Step 2: `client/src/services/LikeService.ts` を作成（新規）
- [x] Step 3: `client/src/components/features/LikeButton.tsx` を作成（新規）
- [x] Step 4: `client/src/pages/TimelinePage.tsx` を変更（RecordCard に LikeButton 追加）
- [x] Step 5: `client/src/services/__tests__/LikeService.test.ts` を作成（新規）
- [x] Step 6: `client/src/components/features/__tests__/LikeButton.test.tsx` を作成（新規）
- [x] Step 7: `client/src/pages/__tests__/TimelinePage.test.tsx` を更新（LikeButton 表示テスト追加）
- [x] Step 8: `aidlc-docs/construction/unit-3-likes/code/code-summary.md` を作成
