# Tech Stack Decisions — Unit 3: 可視化

Unit 1/2 の技術スタックを継承。Unit 3 で追加・確認した項目のみ記載する。

---

## 確認済みライブラリ（追加なし）

| ライブラリ | バージョン | 用途 | 状態 |
|-----------|-----------|------|------|
| `recharts` | `^2.12.7` | 折れ線グラフ（WeightChart） | ✅ 既に package.json に含まれている |

**追加パッケージ**: なし（Unit 3 実装に必要な全ライブラリは Unit 1/2 時点で導入済み）

---

## Recharts 利用方針

**採用理由**:
- React ネイティブ（Hooks 対応、宣言的 API）
- `ResponsiveContainer` でモバイル対応が容易
- `domain={['auto', 'auto']}` で Y 軸自動調整
- Tooltip カスタマイズが柔軟

**利用コンポーネント**:
- `ResponsiveContainer`, `LineChart`, `Line`
- `XAxis`, `YAxis`, `Tooltip`
- カスタム: `CustomTooltip`（関数コンポーネント）

**テスト時の扱い**:
- `vi.mock('recharts', ...)` でモック化
- WeightChart の詳細な SVG アサーションは行わない
- ロジック（EmptyState 表示判定、期間フィルター動作）に集中してテスト

---

## 型定義の補足

Unit 3 で新規追加が必要な型:

```typescript
// client/src/types/index.ts に追記
export type Period = 'all' | '6m' | '3m' | '1m'  // useRecordStore で既に定義済みか確認すること
```

**確認事項**: `Period` 型が Unit 1 の `useRecordStore` で定義済みであれば再定義不要。未定義の場合は `client/src/types/index.ts` に追加する。

---

## 既存スタックの Unit 3 での活用

| ライブラリ | Unit 3 での用途 |
|-----------|----------------|
| `zustand` | useRecordStore.period / selectFilteredRecords / useUIStore.activePhotoId |
| `react-router-dom` | RecordCard 編集ボタン → `navigate('/record?id=xxx')` |
| `dexie` | PhotoService.getById（PhotoThumbnail / PhotoModal） |
| `lucide-react` | RecordCard の編集・削除アイコン、EmptyState アイコン |
| `@testing-library/react` | GraphPage / TimelinePage / PhotoGalleryPage コンポーネントテスト |
| `fast-check` | PBT（期間フィルター / ページネーション境界） |
| `fake-indexeddb` | PhotoThumbnail テスト（PhotoService.getById のモック） |
