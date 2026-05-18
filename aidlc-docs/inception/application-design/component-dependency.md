# コンポーネント依存関係

## 依存関係マトリクス

| コンポーネント | 依存先 |
|--------------|--------|
| HomePage | useRecordStore, useProfileStore, PhotoThumbnail, EmptyState |
| RecordFormPage | useRecordStore, useUIStore, WeightInput, PhotoPicker, RecordService, PhotoService |
| TimelinePage | useRecordStore, useUIStore, TimelineCard, EmptyState |
| GraphPage | useRecordStore, WeightChart, PeriodFilter, EmptyState |
| PhotoGalleryPage | useUIStore, PhotoThumbnail, PhotoModal, PhotoService, EmptyState |
| ProfilePage | useProfileStore, useUIStore |
| WeightChart | Recharts（外部ライブラリ）|
| PhotoPicker | imageCompressor |
| PhotoThumbnail | PhotoService |
| PhotoModal | PhotoService, useUIStore |
| useRecordStore | RecordService, PhotoService |
| useProfileStore | ProfileService |
| RecordService | db（Dexie）|
| PhotoService | db（Dexie）|
| ProfileService | db（Dexie）|
| imageCompressor | browser-image-compression（外部ライブラリ）|

## データフロー図

```
ユーザー操作
    │
    ▼
Pages / Feature Components
    │  Props・コールバック
    ▼
Zustand Stores（useRecordStore / useProfileStore / useUIStore）
    │  async actions
    ▼
Services（RecordService / PhotoService / ProfileService）
    │  Dexie.js API
    ▼
IndexedDB（ブラウザ）
```

## 通信パターン

| パターン | 用途 |
|---------|------|
| **Zustand Store 経由** | 記録・プロファイルのデータ取得・更新 |
| **直接 Service 呼び出し** | PhotoGalleryPage → PhotoService（写真ID一覧のみ） |
| **Props / Callback** | 親→子への状態渡し・子→親へのイベント通知 |
| **React Router navigate()** | ページ遷移 |

## ルーティング構成

```
AppLayout（共通レイアウト）
├── /              → HomePage
├── /records/new   → RecordFormPage (create)
├── /records/:id/edit → RecordFormPage (edit)
├── /timeline      → TimelinePage
├── /graph         → GraphPage
├── /photos        → PhotoGalleryPage
└── /profile       → ProfilePage
```

## レイヤー構成図

```
┌─────────────────────────────────────────┐
│             Pages（ルート）               │
│  Home  RecordForm  Timeline  Graph  ...  │
├─────────────────────────────────────────┤
│         Feature Components              │
│  WeightChart  PhotoPicker  TimelineCard  │
├──────────────┬──────────────────────────┤
│  Zustand     │  UI Components           │
│  Stores      │  ConfirmDialog  Toast    │
│              │  EmptyState  Spinner     │
├──────────────┴──────────────────────────┤
│              Services                   │
│   RecordService  PhotoService  Profile  │
├─────────────────────────────────────────┤
│           Dexie.js（db.ts）             │
├─────────────────────────────────────────┤
│         IndexedDB（ブラウザ）            │
└─────────────────────────────────────────┘
```
