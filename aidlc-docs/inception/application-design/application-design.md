# アプリケーション設計書 — おはぎ成長記録アプリ

## 設計概要

| 項目 | 決定内容 |
|------|---------|
| アーキテクチャ | React SPA（シングルページアプリケーション）|
| フロントエンド | React 18 + TypeScript + Vite |
| スタイリング | Tailwind CSS |
| 状態管理 | Zustand |
| ルーティング | React Router v6 |
| データ永続化 | IndexedDB（Dexie.js ラッパー）|
| グラフ | Recharts |
| 画像圧縮 | browser-image-compression |
| テスト | Vitest + fast-check（PBT）|

---

## ディレクトリ構成（予定）

```
src/
├── main.tsx                  # エントリポイント
├── App.tsx                   # ルーター定義
├── pages/
│   ├── HomePage.tsx
│   ├── RecordFormPage.tsx
│   ├── TimelinePage.tsx
│   ├── GraphPage.tsx
│   ├── PhotoGalleryPage.tsx
│   └── ProfilePage.tsx
├── components/
│   ├── layout/
│   │   ├── AppLayout.tsx
│   │   └── BottomNav.tsx
│   ├── features/
│   │   ├── WeightChart.tsx
│   │   ├── PeriodFilter.tsx
│   │   ├── TimelineCard.tsx
│   │   ├── PhotoPicker.tsx
│   │   ├── PhotoThumbnail.tsx
│   │   ├── PhotoModal.tsx
│   │   └── WeightInput.tsx
│   └── ui/
│       ├── ConfirmDialog.tsx
│       ├── Toast.tsx
│       ├── EmptyState.tsx
│       ├── LoadingSpinner.tsx
│       └── ErrorBoundary.tsx
├── services/
│   ├── db.ts                 # Dexie.js DB定義
│   ├── recordService.ts
│   ├── photoService.ts
│   └── profileService.ts
├── stores/
│   ├── useRecordStore.ts
│   ├── useProfileStore.ts
│   └── useUIStore.ts
├── utils/
│   ├── imageCompressor.ts
│   ├── validators.ts
│   └── dateUtils.ts
└── types/
    └── index.ts              # GrowthRecord, Photo, Profile 型定義
```

---

## 画面遷移図

```
┌──────────────────────────────────────┐
│           BottomNav（共通）           │
│  [ホーム] [記録一覧] [＋] [グラフ] [写真] │
└──────────────────────────────────────┘
       │         │       │      │      │
       ▼         ▼       ▼      ▼      ▼
   HomePage  Timeline   +  GraphPage  PhotoGallery
                     RecordForm
                         │
                    （編集ボタン）
                         │
                  RecordFormPage
                    (edit mode)
```

---

## コンポーネント一覧

**詳細**: [components.md](components.md)

| 分類 | コンポーネント |
|------|--------------|
| Pages | HomePage, RecordFormPage, TimelinePage, GraphPage, PhotoGalleryPage, ProfilePage |
| Layout | AppLayout, BottomNav |
| Features | WeightChart, PeriodFilter, TimelineCard, PhotoPicker, PhotoThumbnail, PhotoModal, WeightInput |
| UI | ConfirmDialog, Toast, EmptyState, LoadingSpinner, ErrorBoundary |

---

## サービス・ストア一覧

**詳細**: [services.md](services.md)

| 分類 | 名前 | 責務 |
|------|------|------|
| DB | db.ts | Dexie.js スキーマ・接続管理 |
| Service | RecordService | 成長記録 CRUD |
| Service | PhotoService | 写真バイナリ CRUD |
| Service | ProfileService | プロファイル読み書き |
| Store | useRecordStore | 記録リスト・期間フィルター状態 |
| Store | useProfileStore | プロファイル状態 |
| Store | useUIStore | トースト・確認ダイアログ・モーダル状態 |

---

## ユーザーストーリーとコンポーネントのマッピング

| US | タイトル | 主担当コンポーネント |
|----|---------|-------------------|
| US-01 | ホーム画面 | HomePage |
| US-02 | 体重記録 | RecordFormPage, WeightInput |
| US-03 | 写真添付 | RecordFormPage, PhotoPicker |
| US-04 | グラフ | GraphPage, WeightChart, PeriodFilter |
| US-05 | タイムライン | TimelinePage, TimelineCard |
| US-06 | 写真一覧 | PhotoGalleryPage, PhotoThumbnail, PhotoModal |
| US-07 | 記録編集 | RecordFormPage（edit mode） |
| US-08 | 記録削除 | TimelinePage, ConfirmDialog |
| US-09 | 写真削除 | PhotoModal, ConfirmDialog |
| US-10 | プロファイル | ProfilePage |

---

## セキュリティ設計（適用ルール）

| ルール | 対応内容 |
|--------|---------|
| SECURITY-04 | ホスティング時にHTTPヘッダー設定（CSP, HSTS等） |
| SECURITY-05 | WeightInput・ProfilePage で入力バリデーション |
| SECURITY-09 | ErrorBoundary でスタックトレースを本番環境で非表示 |
| SECURITY-10 | package-lock.json 管理・依存パッケージ固定 |
| SECURITY-15 | ErrorBoundary によるグローバルエラーハンドリング |
| その他 | N/A（サーバーなし・認証なし） |

---

## 依存関係図

**詳細**: [component-dependency.md](component-dependency.md)

```
Pages → Stores → Services → Dexie.js → IndexedDB
Pages → Feature Components
Pages → UI Components
```
