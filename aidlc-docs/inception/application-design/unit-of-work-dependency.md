# ユニット依存関係マトリクス (Unit Dependency Matrix)

## 依存関係サマリー

```
Unit 1: データ層
    ↓ 依存（uses）
Unit 2: コアUI ─── Unit 3: 可視化
```

**依存方向**: 単方向（循環依存なし）
- Unit 2 は Unit 1 に依存
- Unit 3 は Unit 1 に依存、Unit 2 の共通UIコンポーネントを利用
- Unit 1 は他ユニットに依存しない（基盤レイヤー）

---

## 依存関係マトリクス

| 依存元 ↓ / 依存先 → | Unit 1: データ層 | Unit 2: コアUI | Unit 3: 可視化 |
|---|---|---|---|
| **Unit 1: データ層** | — | ✗ なし | ✗ なし |
| **Unit 2: コアUI** | ✅ 強依存 | — | ✗ なし |
| **Unit 3: 可視化** | ✅ 強依存 | ✅ 共通UIのみ | — |

**凡例**:
- ✅ 強依存: このユニットの完成が必須
- ✅ 共通UIのみ: Toast, ConfirmDialog, EmptyState, LoadingSpinner のみ使用
- ✗ なし: 依存なし

---

## 詳細依存関係

### Unit 2 → Unit 1 の依存

| Unit 2 ファイル | 使用する Unit 1 リソース | 用途 |
|---------------|----------------------|------|
| `src/pages/HomePage.tsx` | `useRecordStore`, `useProfileStore` | 最新体重・プロファイル取得 |
| `src/pages/RecordFormPage.tsx` | `useRecordStore`, `useUIStore` | 記録保存・トースト表示 |
| `src/pages/ProfilePage.tsx` | `useProfileStore`, `useUIStore` | プロファイル保存・トースト表示 |
| `src/components/features/WeightInput.tsx` | `validators.validateWeight` | 入力バリデーション |
| `src/components/features/PhotoPicker.tsx` | `imageCompressor.compressImage` | 写真圧縮 |
| `src/components/layout/AppLayout.tsx` | `useUIStore` | Toast/ConfirmDialog レンダリング |

### Unit 3 → Unit 1 の依存

| Unit 3 ファイル | 使用する Unit 1 リソース | 用途 |
|---------------|----------------------|------|
| `src/pages/GraphPage.tsx` | `useRecordStore` | 全記録取得・期間フィルター |
| `src/pages/TimelinePage.tsx` | `useRecordStore`, `useUIStore` | 記録一覧・削除・確認ダイアログ |
| `src/pages/PhotoGalleryPage.tsx` | `PhotoService`, `useUIStore` | 写真ID一覧・削除 |
| `src/components/features/WeightChart.tsx` | `dateUtils.filterByPeriod` | 期間フィルター適用 |
| `src/components/features/PhotoThumbnail.tsx` | `PhotoService.getById`, `PhotoService.toObjectURL` | 写真データ取得・URL変換 |
| `src/components/features/PhotoModal.tsx` | `PhotoService.delete`, `useUIStore` | 写真削除・確認ダイアログ |

### Unit 3 → Unit 2 の依存（共通UIのみ）

| Unit 3 ファイル | 使用する Unit 2 コンポーネント | 用途 |
|---------------|---------------------------|------|
| `src/pages/TimelinePage.tsx` | `EmptyState`, `LoadingSpinner` | 空状態・ローディング表示 |
| `src/pages/GraphPage.tsx` | `EmptyState` | 記録不足時の表示 |
| `src/pages/PhotoGalleryPage.tsx` | `EmptyState`, `LoadingSpinner` | 空状態・ローディング表示 |

> **注記**: Toast, ConfirmDialog は `useUIStore`（Unit 1）経由で `AppLayout`（Unit 2）がレンダリングするため、Unit 3 が直接インポートする必要はない。

---

## 開発順序と理由

### 必須順序: Unit 1 → Unit 2 → Unit 3

```
Week 1-2       Week 2-3        Week 3-4
[Unit 1]  ──→  [Unit 2]  ──→  [Unit 3]
データ層         コアUI            可視化
（基盤）         （依存: U1）       （依存: U1, U2一部）
```

| 順序 | 理由 |
|------|------|
| Unit 1 が最初 | Unit 2, 3 の両方が依存する基盤レイヤー。先行しないとモック実装が必要になり非効率 |
| Unit 2 が2番目 | Unit 3 が共通UIコンポーネントを利用するため、Unit 2 完成後に Unit 3 を開始 |
| Unit 3 が最後 | Unit 1, 2 に依存。全ての基盤が揃った状態で可視化機能を実装 |

---

## 外部ライブラリ依存関係

| ライブラリ | バージョン | 使用ユニット | 用途 |
|-----------|----------|------------|------|
| `dexie` | ^4.x | Unit 1 | IndexedDB ラッパー |
| `zustand` | ^4.x | Unit 1 | グローバル状態管理 |
| `browser-image-compression` | ^2.x | Unit 1 | 写真圧縮（2MB制限） |
| `react` | ^18.x | Unit 2, 3 | UIフレームワーク |
| `react-dom` | ^18.x | Unit 2, 3 | DOM レンダリング |
| `react-router-dom` | ^6.x | Unit 2, 3 | SPA ルーティング |
| `tailwindcss` | ^3.x | Unit 2, 3 | スタイリング |
| `recharts` | ^2.x | Unit 3 | グラフ描画 |
| `vitest` | ^1.x | 全ユニット | テストランナー |
| `fast-check` | ^3.x | 全ユニット | プロパティベーステスト |
| `@testing-library/react` | ^14.x | Unit 2, 3 | コンポーネントテスト |

---

## リスクと軽減策

| リスク | 影響ユニット | 軽減策 |
|-------|------------|-------|
| IndexedDB API の非同期処理の複雑さ | Unit 1 | Dexie.js の Promise/async-await を一貫使用。Unit 1 完了前に他ユニット開始しない |
| ObjectURL のメモリリーク | Unit 3 | PhotoThumbnail/PhotoModal の useEffect cleanup で `URL.revokeObjectURL` を確実に呼ぶ |
| 写真圧縮の品質劣化 | Unit 1 | `browser-image-compression` のデフォルト品質設定を維持。テストで 2MB 以下を確認 |
| Recharts のモバイル描画崩れ | Unit 3 | `ResponsiveContainer` を使用。375px 幅での手動確認必須 |
