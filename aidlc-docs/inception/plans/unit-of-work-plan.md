# Units Generation Plan

## プロジェクト概要
- **プロジェクト**: おはぎ成長記録アプリ（React SPA / グリーンフィールド）
- **ユニット数**: 3
- **開発順序**: データ層 → コアUI → 可視化

---

## 分解方針

### ユニット定義アプローチ
- **境界原則**: 技術レイヤー分割（データ層 / プレゼンテーション層 / 可視化層）
- **依存方向**: Unit 1 → Unit 2 → Unit 3（単方向依存）
- **ユーザーストーリー割当**: 各ユニットに関連するストーリーを明確に割り当て

### ユーザー確認事項
- **開発順序**: データ層 → コアUI → 可視化（承認済み）
- **ユニット境界**: 現状の割り当て（承認済み）

---

## 実行ステップ

### Part 1: 計画
- [x] ユニット分解方針の確認
- [x] 開発順序の確認（データ層 → コアUI → 可視化）
- [x] ユニット境界の確認（承認済み）
- [x] ユーザー承認取得

### Part 2: 成果物生成
- [x] `aidlc-docs/inception/application-design/unit-of-work.md` — ユニット定義と責務
- [x] `aidlc-docs/inception/application-design/unit-of-work-dependency.md` — 依存関係マトリクス
- [x] `aidlc-docs/inception/application-design/unit-of-work-story-map.md` — ストーリーとユニットのマッピング

---

## ユニット詳細

### Unit 1: データ層 (Data Layer)

**責務**:
- IndexedDB スキーマ定義（Dexie.js）
- CRUD サービス層（RecordService, PhotoService, ProfileService）
- 画像圧縮ユーティリティ（imageCompressor）
- バリデーションユーティリティ（validators）
- 日付ユーティリティ（dateUtils）
- Zustand ストア（useRecordStore, useProfileStore, useUIStore）

**コンポーネント/ファイル**:
- `src/db/database.ts` — OhagiDatabase（Dexie.js）
- `src/types/index.ts` — GrowthRecord, Photo, Profile 型定義
- `src/services/RecordService.ts`
- `src/services/PhotoService.ts`
- `src/services/ProfileService.ts`
- `src/stores/useRecordStore.ts`
- `src/stores/useProfileStore.ts`
- `src/stores/useUIStore.ts`
- `src/utils/imageCompressor.ts`
- `src/utils/validators.ts`
- `src/utils/dateUtils.ts`

**関連ストーリー**: US-02, US-03, US-07, US-08, US-09, US-10

---

### Unit 2: コアUI (Core UI)

**責務**:
- アプリケーションレイアウト（AppLayout, BottomNav）
- ホーム画面（HomePage）
- 記録フォーム（RecordFormPage）
- プロファイル画面（ProfilePage）
- 共通UIコンポーネント（Toast, ConfirmDialog, EmptyState, LoadingSpinner）
- フォーム入力コンポーネント（WeightInput, PhotoPicker）

**コンポーネント/ファイル**:
- `src/App.tsx` — ルーティング設定
- `src/components/layout/AppLayout.tsx`
- `src/components/layout/BottomNav.tsx`
- `src/pages/HomePage.tsx`
- `src/pages/RecordFormPage.tsx`
- `src/pages/ProfilePage.tsx`
- `src/components/features/WeightInput.tsx`
- `src/components/features/PhotoPicker.tsx`
- `src/components/ui/Toast.tsx`
- `src/components/ui/ConfirmDialog.tsx`
- `src/components/ui/EmptyState.tsx`
- `src/components/ui/LoadingSpinner.tsx`
- `src/main.tsx` — エントリーポイント
- `index.html`
- `tailwind.config.ts`, `vite.config.ts`, `tsconfig.json` など設定ファイル

**関連ストーリー**: US-01, US-02, US-03, US-10

---

### Unit 3: 可視化 (Visualization)

**責務**:
- タイムライン画面（TimelinePage）
- 体重グラフ画面（GraphPage, WeightChart）
- 写真一覧画面（PhotoGalleryPage, PhotoModal, PhotoThumbnail）

**コンポーネント/ファイル**:
- `src/pages/TimelinePage.tsx`
- `src/pages/GraphPage.tsx`
- `src/pages/PhotoGalleryPage.tsx`
- `src/components/features/WeightChart.tsx`
- `src/components/features/PhotoModal.tsx`
- `src/components/features/PhotoThumbnail.tsx`

**関連ストーリー**: US-04, US-05, US-06

---

## 品質チェックリスト

- [x] 全ストーリー（US-01〜US-10）がいずれかのユニットに割り当て済み
- [x] ユニット間の依存が単方向（循環依存なし）
- [x] 各ユニットは独立してテスト可能
- [x] コード組織方針が application-design.md と整合
