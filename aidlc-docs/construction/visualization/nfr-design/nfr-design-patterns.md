# NFR Design Patterns — Unit 3: 可視化

Unit 1/2 で確立した PATTERN-01〜11 を継承し、Unit 3 固有の新パターンを追加する。

---

## 継承パターン（Unit 1/2 で確立済み）

| パターン | 名称 | Unit 3 での適用箇所 |
|---------|------|-------------------|
| PATTERN-01 | オフセットページネーション | TimelinePage（PAGE_SIZE=50, page+1 累積ロード） |
| PATTERN-02 | ObjectURL 遅延ロード + cleanup | PhotoThumbnail / PhotoModal（各コンポーネントで適用） |
| PATTERN-04 | ServiceError ラッピング | RecordService / PhotoService 呼び出し時 |
| PATTERN-06 | Zustand Selector | `useRecordStore(selectFilteredRecords)`, `useUIStore(s => s.activePhotoId)` |

---

## PATTERN-12: チャートデータメモ化

**問題**: `records` が変化するたびに `slice + sort + map` の変換処理が実行される。レコード数が多い場合は不要な再計算が発生する。

**解決策**: `useMemo` で chartData をメモ化し、`records` が変化したときのみ再計算する。

```typescript
// WeightChart.tsx
const chartData = useMemo(
  () =>
    records
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(r => ({ date: r.date, weightKg: r.weightKg })),
  [records]
)
```

**適用条件**: props の配列を変換してグラフ用データを生成する箇所すべて

---

## PATTERN-13: Recharts テストモック

**問題**: Recharts は SVG を複雑に生成するため、`@testing-library/react` による DOM アサーションが困難。テスト内で実際の Recharts を使うと SVG ノードのクエリが必要になり、テストが壊れやすくなる。

**解決策**: `vi.mock('recharts', ...)` でグラフコンポーネントを軽量なスタブに差し替え、ビジネスロジック（EmptyState 表示判定・データ変換）のテストに集中する。

```typescript
// テストファイル冒頭（GraphPage.test.tsx, WeightChart.test.tsx）
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  LineChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="line-chart">{children}</div>
  ),
  Line: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
}))
```

**テスト対象の優先順位**:
1. `filteredRecords.length < 2` → EmptyState 表示（WeightChart は表示されない）
2. `filteredRecords.length >= 2` → LineChart が表示される（モック確認）
3. 期間フィルターボタンのタップ → `setPeriod` 呼び出し

**適用条件**: Recharts を import するコンポーネントのすべてのテストファイル

---

## PATTERN-14: PhotoModal ObjectURL ライフサイクル管理

**問題**: `activePhotoId` が null → 非 null → 別の非 null と変化するとき、前の ObjectURL を解放してから新しいものを生成する必要がある。単純な cleanup 関数では解放のタイミングがずれる場合がある。

**解決策**: `useEffect` 内で「前回の ObjectURL への ref を保持」してから新しいものを生成し、cleanup 関数でその ref を解放する。

```typescript
// PhotoModal.tsx
useEffect(() => {
  if (activePhotoId === null) return

  let currentUrl: string | null = null
  let cancelled = false

  setIsLoading(true)
  PhotoService.getById(activePhotoId).then(async photo => {
    if (cancelled) return
    const record = await RecordService.getById(photo.recordId)
    if (cancelled) return
    const url = URL.createObjectURL(photo.blob)
    currentUrl = url
    setPhoto(photo)
    setRecord(record)
    setObjectUrl(url)
    setIsLoading(false)
  })

  return () => {
    cancelled = true
    if (currentUrl) URL.revokeObjectURL(currentUrl)
  }
}, [activePhotoId])
```

**ポイント**:
- `cancelled` フラグで非同期処理の競合（race condition）を防ぐ
- `currentUrl` をローカル変数で保持することで cleanup 関数が確実に解放できる
- `activePhotoId` が null のときは何もしない（null → null の変化で余計な処理を走らせない）

**適用条件**: 非同期で ObjectURL を生成し、props/state が変化したときに前の URL を解放する必要があるコンポーネント

---

## formatXAxisDate — 純粋関数として抽出

**方針**: X 軸の日付フォーマット関数は `client/src/utils/dateUtils.ts` に追加する。WeightChart.tsx 内にインライン定義しない。

```typescript
// client/src/utils/dateUtils.ts に追加
export function formatXAxisDate(dateStr: string, period: Period): string {
  const [year, month, day] = dateStr.split('-')
  if (period === '1m') return `${month}/${day}`
  if (period === '3m' || period === '6m') return `${parseInt(month)}月`
  return `${year}/${parseInt(month)}`  // 'all'
}
```

**理由**: 純粋関数として抽出することで、Recharts のモックなしに単体テストが可能になる。
