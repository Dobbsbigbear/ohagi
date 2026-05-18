# NFR Requirements — Unit 3: 可視化

Unit 2 で確立した NFR 基盤（UI-01〜UI-07）を継承し、Unit 3 特有の要件を追加定義する。

---

## VIS-01: グラフ描画パフォーマンス

**要件**: WeightChart はデータ件数に関わらず描画遅延が視覚的に目立たないこと

**制約条件**:
- `selectFilteredRecords` の結果（最大で全期間レコード数 ≈ 数百件）を Recharts に渡す
- `period === 'all'` でも `getPaginated(0, 1000)` で全件取得済みのデータを使用（追加 DB 問合せなし）
- `ResponsiveContainer width="100%"` でコンテナリサイズに対応

**実装ガイドライン**:
- `chartData` の変換（slice + sort + map）は render 内ではなく `useMemo` を使用
- Recharts の `dot={false}` でデータ点の描画を省略（大量データ時の性能向上）
- `interval="preserveStartEnd"` でラベル間引き（DOM ノード数削減）

---

## VIS-02: モバイルファースト（Unit 2 継承）

**要件**: Unit 2 の UI-02 を継承。Unit 3 固有の追加要件：

- グラフ高さ固定 300px（小画面でも視認可能）
- 期間フィルターボタン群: 横並び 4 ボタン、タッチターゲット 44px 以上
- RecordCard: 編集・削除ボタン 44px 以上のタッチターゲット
- PhotoThumbnail: 3 列グリッド、タップ領域が正方形の全体

---

## VIS-03: アクセシビリティ

**要件**: WCAG 2.1 AA 準拠を目標。ただし Recharts SVG グラフは最小限対応とする（個人アプリ）。

**WeightChart のアクセシビリティ**（aria-label のみ対応）:
```tsx
// SVG 要素に aria-label を付与（Recharts の className prop 経由）
// テーブル代替表示は実装しない
<LineChart aria-label="体重グラフ" ... />
```

**PhotoModal のアクセシビリティ**（Unit 2 ConfirmDialog パターン継承）:
- `role="dialog"`, `aria-modal="true"`, `aria-label="写真詳細"`
- Escape キーで閉じる
- 外部クリックで閉じる

**RecordCard のアクセシビリティ**:
- 編集ボタン: `aria-label="記録を編集"`
- 削除ボタン: `aria-label="記録を削除"`

**PhotoThumbnail のアクセシビリティ**:
- `<img alt={alt ?? '記録写真'} />` で代替テキスト
- ロード中プレースホルダー: `aria-busy="true"`

---

## VIS-04: メモリ管理（PATTERN-02 継承・拡張）

**要件**: ObjectURL を適切に解放し、ブラウザのメモリリークを防ぐ

**PhotoThumbnail**（各サムネイルごと）:
- マウント時: `URL.createObjectURL` → ObjectURL 生成
- アンマウント時: `URL.revokeObjectURL` → 即時解放
- 仮想スクロールは導入しない（シンプルに全件レンダリング、数百件程度なら許容範囲）

**PhotoModal**（モーダル全体で 1 つの ObjectURL）:
- `activePhotoId` が変化するたびに前の ObjectURL を解放してから新しいものを生成
- `activePhotoId === null` になったとき必ず解放

**リスク受容**: 写真が数百枚ある場合、全サムネイルの ObjectURL が同時にメモリを占有する可能性あり。おはぎの成長記録（犬 1 匹、数年間）は現実的に数百枚以内であり、個人アプリとして許容する。

---

## VIS-05: セキュリティ（Unit 1/2 継承）

Unit 1/2 で確立したセキュリティ基盤を継承。Unit 3 固有の確認事項：

- 写真表示は IndexedDB の Blob → ObjectURL 変換のみ（外部 URL を使用しない）
- `dangerouslySetInnerHTML` を使用しない（XSS リスクなし）
- ユーザー入力を含む文字列をそのまま DOM に挿入しない

---

## VIS-06: テスト要件

**要件**: Unit 3 の主要ロジックをユニットテストでカバーする

**Recharts モック戦略**（`vi.mock('recharts', ...)` を使用）:
```typescript
// テストファイル冒頭に配置
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => children,
  LineChart: ({ children }: any) => <div data-testid="line-chart">{children}</div>,
  Line: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
}))
```

**GraphPage テスト対象**:
- `filteredRecords.length < 2` → EmptyState 表示（`period === 'all'` / フィルターあり 2 パターン）
- 期間フィルターボタンタップ → `setPeriod` 呼び出し
- PBT: `fc.array(recordArbitrary, { minLength: 2 })` → WeightChart が表示される

**TimelinePage テスト対象**:
- 空状態（total === 0）→ EmptyState 表示
- 削除後: records から除去、total デクリメント
- `records.length >= total` → 「もっと読む」非表示
- PBT: `fc.array(recordArbitrary)` でページネーション境界

**PhotoGalleryPage テスト対象**:
- photoIds.length === 0 → EmptyState 表示
- 写真削除コールバック → photoIds から除去されること

**PhotoThumbnail テスト対象**:
- マウント → `URL.createObjectURL` 呼び出し
- アンマウント → `URL.revokeObjectURL` 呼び出し（PATTERN-02 検証）

---

## VIS-07: 保守性

**要件**: Unit 3 コンポーネントが独立してテスト・保守しやすいこと

- `WeightChart` は純粋プレゼンテーショナルコンポーネント（props のみ、ストア直接参照なし）
- `formatXAxisDate` は純粋関数として抽出（テスト容易）
- `RecordCard` は TimelinePage の内部コンポーネントとして定義（過度な抽象化を避ける）
- `PhotoModal` の削除フローはコールバック経由（PhotoGalleryPage との疎結合）
